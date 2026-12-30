#include "QalaPlay.h"
#include "QalaVisual.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "HAL/PlatformMisc.h"
#include "HAL/PlatformProcess.h"
#include "GameFramework/Character.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/PackageName.h"
#include "Modules/ModuleManager.h"
#include "InputCoreTypes.h"
#include "InputKeyEventArgs.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "UnrealClient.h"

enum class EQalaView {Title, CityStart, Duel, Pause, Result, Quarter, Lane, Error};

namespace
{
    // Send test input through the normal controller rather than calling OpenLevel from the test.
    void QalaSendKey(APlayerController& PC, const FKey& Key, EInputEvent Event)
    {
        if (UGameViewportClient* Client=PC.GetWorld()->GetGameViewport())
        {
            PC.InputKey(FInputKeyEventArgs(Client->Viewport,FInputDeviceId::CreateFromInternalId(0),
                                         Key,Event,FPlatformTime::Cycles64()));
        }
    }

    int32 QalaSmokeSite()
    {
        int32 Number=1;
        FParse::Value(FCommandLine::Get(),TEXT("QalaSmokeSite="),Number);
        return Number;
    }

    void QalaSmokeFailed(const TCHAR* Reason)
    {
        UE_LOG(LogTemp,Error,TEXT("QALA_CITY_FAILED %s"),Reason);
        FPlatformMisc::RequestExit(false);
    }
}

struct FQalaSession
{
    UWorld* World=nullptr;
    ACameraActor* View=nullptr;
    EQalaView Screen=EQalaView::Title;
    QalaVisual::Model Yard, Rider, Guard, Horse, Trip;
    Qala::Duel Fight;
    Qala::Motion Motion;
    Qala::Walk Walk;
    Qala::Input Intent;
    Qala::Body Hero;
    double CameraFraction=1.;
    double Debt=0, ArtTime=0, Yaw=0, Pitch=-.052, FreeLook=0;
    bool ShowInfo=true;
    bool Streaming=false;
    FString CityStatus;
    int32 Site=1;
    int32 SmokeSite=0;
    int32 ReturnSite=0;
    bool bEnterSent=false;
    bool bMountSent=false;
    bool bDigitSent=false;
    bool bOpenKeySent=false;
    bool bOpeningCity=false;
    double CityRequestedAt=0.;
    FString Location() const
    {
        const TCHAR* Names[]={TEXT("Qız qalası"),TEXT("Şirvanşahlar sarayı"),TEXT("Fəvvarələr meydanı"),TEXT("Filarmoniya"),TEXT("Olimpiya stadionu")};
        return FString::Printf(TEXT("1–5   %d · %s"),Site,Names[Site-1]);
    }
    void Atlas()
    {
        if(Streaming){CityStatus=TEXT("Xəritəni öz kompüterində Atlas/Baki.html ilə aç.");return;}
        const FString File=FPaths::ConvertRelativePathToFull(FPaths::ProjectDir()/TEXT("Atlas/Baki.html"));
        if(!FPaths::FileExists(File)){CityStatus=TEXT("Atlas/Baki.html tapılmadı.");return;}
        FPlatformProcess::LaunchFileInDefaultExternalApplication(*File);
    }
    bool OpenCity()
    {
        CityStatus=TEXT("Xəritə qoşulmayıb. UE_Baki/OXU.md faylına bax.");
        if(!FModuleManager::Get().IsModuleLoaded(FName(TEXT("BakuDrive"))))return false;
        for(const TCHAR* Path : {TEXT("/Game/City/Baku"),TEXT("/Game/City/Ground_0"),
                TEXT("/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode")}){
            if(!FPackageName::DoesPackageExist(FString(Path))){
                UE_LOG(LogTemp,Error,TEXT("Incomplete city package %s"),Path);
                CityStatus=TEXT("Şəhər faylları natamamdır. Jurnala bax.");
                return false;
            }
        }
        // Persistent level travel, not a second game or another editor window.
        // Its own native world subsystem supplies streaming, day/night, crowds and transit.
        CityStatus=TEXT("Bakı yüklənir. F10 ilə menyuya qayıt.");
        UE_LOG(LogTemp,Display,TEXT("QALA_CITY_REQUEST %d"),Site);
        UGameplayStatics::OpenLevel(World,FName(TEXT("/Game/City/Baku")),true,
            FString::Printf(TEXT("game=/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.BP_VehicleAdvGameMode_C?QalaSite=%d"),Site));
        return true;
    }
    // The desktop launcher passes one digit only to its game process. Never
    // re-enter the city on F10, map recovery, an editor preview or a smoke run.
    bool QueueCity(UWorld* InWorld,const FString& Choice,bool Returned,bool Testing)
    {
        static bool Used=false;
        if(Used || Returned || Testing || Choice.Len()!=1 ||
           Choice[0]<TEXT('1') || Choice[0]>TEXT('5'))return false;
        Used=true;
        World=InWorld;
        Site=Choice[0]-TEXT('0');
        Screen=EQalaView::CityStart;
        return true;
    }
    bool InStreet() const {return Screen==EQalaView::Lane || Screen==EQalaView::Quarter;}
    bool Pressed(APlayerController& PC, const FKey& Key) const {return PC.WasInputKeyJustPressed(Key);}
    bool Begin(UWorld* InWorld)
    {
        World=InWorld;
        FString StreamURL;
        Streaming=FParse::Value(FCommandLine::Get(),TEXT("PixelStreamingURL="),StreamURL) && !StreamURL.IsEmpty();
        View=World->SpawnActor<ACameraActor>();
        if(!View)return false;
        QalaVisual::Daylight(World,View);
        if(!Yard.Open(World,TEXT("yard"),false) || !Horse.Open(World,TEXT("horse"),true) ||
           !Rider.Open(World,TEXT("rider"),true) || !Guard.Open(World,TEXT("enemy"),true))return false;
        Reset(false);
        PositionCamera();
        return true;
    }
    void ShowCourt(bool Visible)
    {
        for(auto* M:{&Yard,&Rider,&Guard,&Horse})M->Component->SetVisibility(Visible);
    }
    void Reset(bool Play)
    {
        if(Trip.Component)Trip.Free();
        ShowCourt(true);
        Screen=Play?EQalaView::Duel:EQalaView::Title;
        Fight.reset();
        Motion=Qala::Motion{};
        if(!Play)Qala::titleTake(Fight,Motion);
        Intent=Qala::Input{};
        CameraFraction=1.;
        Debt=ArtTime=FreeLook=Yaw=0;
        Pitch=-.052;
        ShowInfo=true;
        UpdateActors(true);
    }
    bool Street(bool Narrow)
    {
        ShowCourt(false);
        Screen=Narrow?EQalaView::Lane:EQalaView::Quarter;
        Walk.start(Narrow);
        Intent=Qala::Input{};
        ShowInfo=true;Debt=0;
        if(!Trip.Open(World,Narrow?TEXT("lane"):TEXT("quarter"),false) || !Walk.fits(Trip.Data,Walk.x,Walk.y)){
            Screen=EQalaView::Error;
            return false;
        }
        PositionCamera();
        return true;
    }
    void UpdateActors(bool Reskin)
    {
        if(Motion.present(Fight,Rider.Data,Horse.Data,Guard.Data,Hero,Reskin)){
            Rider.Display(Fight.weapon==2,Fight.mounted);
            Guard.Display();
            Horse.Display();
        }
        Rider.Place(Hero);Horse.Place(Fight.horse);Guard.Place(Fight.enemy);
    }
    void PositionCamera(double DeltaSeconds=0.)
    {
        if(InStreet()){
            View->GetCameraComponent()->SetFieldOfView(Walk.lane?86.90368f:93.f);
            View->SetActorLocationAndRotation(FVector(Walk.x*100.,Walk.y*100.,Walk.height*100.),
                FRotator(FMath::RadiansToDegrees(Walk.pitch),FMath::RadiansToDegrees(Walk.yaw),0));
            return;
        }
        if(Screen==EQalaView::Title){
            const FVector Start(-1295.,104.,157.),Target(0.,-165.,276.);
            View->GetCameraComponent()->SetFieldOfView(70.01396f);
            View->SetActorLocationAndRotation(Start,(Target-Start).Rotation());
            Rider.Component->SetVisibility(true);Horse.Component->SetVisibility(true);
            return;
        }
        const auto Chase=Motion.chase();
        View->GetCameraComponent()->SetFieldOfView(float(Chase.fov));
        const FRotator Facing(FMath::RadiansToDegrees(Pitch),FMath::RadiansToDegrees(Yaw),0);
        const Qala::Body Eyes=Motion.eye(Fight);
        const FVector Focus=QalaVisual::Position(Eyes);
        const FVector Right=FRotationMatrix(Facing).GetUnitAxis(EAxis::Y);
        const FVector Arm=QalaVisual::ChaseArm(Facing,Right,Chase);
        const double Safe=Fight.cameraLimit(Eyes,{Arm.X*.01,Arm.Y*.01,Arm.Z*.01},Motion.change>0);
        CameraFraction=Qala::Duel::cameraFraction(CameraFraction,Safe,DeltaSeconds);
        const double U=CameraFraction;
        const bool Visible=Arm.Size()*U>(Fight.mounted?115.:64.);
        if(Rider.Component->IsVisible()!=Visible)Rider.Component->SetVisibility(Visible);
        Horse.Component->SetVisibility(!Fight.mounted || Visible);
        View->SetActorLocationAndRotation(Focus+Arm*U,Facing);
    }
    void Pause()
    {
        Fight.cancel();
        Screen=EQalaView::Pause;
        Intent=Qala::Input{};
        Intent.weapon=Fight.weapon;
        Debt=0;
    }
    void Step(AQalaController& PC,double Delta)
    {
        if(Screen==EQalaView::CityStart){
            // Request travel from the first local player tick. The courtyard
            // geometry and characters are not needed on the way into Baku.
            if(!bOpeningCity){
                bOpeningCity=OpenCity();
                if(bOpeningCity){CityRequestedAt=World->GetTimeSeconds();return;}
            }else{
                if(World->GetTimeSeconds()-CityRequestedAt<10.)return;
                CityStatus=TEXT("Bakı açılmadı. U ilə yenidən sına.");
            }
            bOpeningCity=false;
            if(!Begin(World))Screen=EQalaView::Error;
            if(View)PC.SetViewTarget(View);
            return;
        }
        auto Down=[&](const FKey& K){return PC.IsInputKeyDown(K);};
        auto Hit=[&](const FKey& K){return Pressed(PC,K);};
        const double DT=FMath::Clamp(Delta,0.,.12);
        if(ReturnSite){
            if(World->GetTimeSeconds()>15.f || Site!=ReturnSite ||
               (Screen!=EQalaView::Title && Screen!=EQalaView::Duel)){
                QalaSmokeFailed(TEXT("duel did not start after city return"));return;
            }
            if(!bEnterSent){
                if(World->GetTimeSeconds()<.5f)return;
                QalaSendKey(PC,EKeys::Enter,IE_Pressed);
                bEnterSent=true;
                return;
            }
            if(Screen==EQalaView::Title && !Hit(EKeys::Enter))return;
        }
        if(Screen==EQalaView::Error){
            const FKey CityKeys[]={EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five};
            for(int32 i=0;i<5;++i)if(Hit(CityKeys[i])){Site=i+1;CityStatus.Reset();}
            if(Hit(EKeys::U)){OpenCity();return;}
            if(Yard.Component && Guard.Component && (Hit(EKeys::M)||Hit(EKeys::Escape))){
                Reset(false); PositionCamera();
            }
            return;
        }
        if(Screen==EQalaView::Title){
            const FKey Keys[]={EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five};
            if(SmokeSite){
                if(World->GetTimeSeconds()>45.f){QalaSmokeFailed(TEXT("menu timeout"));return;}
                if(bOpeningCity || World->GetTimeSeconds()<.5f)return;
                if(!bDigitSent){
                    QalaSendKey(PC,Keys[SmokeSite-1],IE_Pressed);
                    bDigitSent=true;
                    return;
                }
            }
            for(int32 i=0;i<5;++i)if(Hit(Keys[i])){
                Site=i+1;
                CityStatus.Reset();
                if(SmokeSite){
                    if(Site!=SmokeSite || bOpenKeySent){QalaSmokeFailed(TEXT("unexpected selection"));return;}
                    QalaSendKey(PC,Keys[i],IE_Released);
                    UE_LOG(LogTemp,Display,TEXT("QALA_CITY_SELECTED %d"),Site);
                    QalaSendKey(PC,EKeys::U,IE_Pressed);
                    bOpenKeySent=true;
                    return;
                }
            }
            if(Hit(EKeys::K)){Atlas();return;}
            if(Hit(EKeys::U)){
                if(SmokeSite && !bOpenKeySent){QalaSmokeFailed(TEXT("early travel"));return;}
                if(SmokeSite)QalaSendKey(PC,EKeys::U,IE_Released);
                const bool Opened=OpenCity();
                if(SmokeSite){
                    bOpeningCity=Opened;
                    if(!Opened)QalaSmokeFailed(TEXT("could not open city"));
                }
                return;
            }
            if(Hit(EKeys::Enter)){
                if(ReturnSite)QalaSendKey(PC,EKeys::Enter,IE_Released);
                Reset(true);
            }
            else if(Hit(EKeys::B)||Hit(EKeys::V)){Street(Hit(EKeys::V));return;}
        }else if(Screen==EQalaView::Pause || Screen==EQalaView::Result){
            if(Hit(EKeys::M))Reset(false);
            else if(Hit(EKeys::R))Reset(true);
            else if(Screen==EQalaView::Pause && (Hit(EKeys::Escape)||Hit(EKeys::Enter)))Screen=EQalaView::Duel;
        }else if(Hit(EKeys::Escape)||Hit(EKeys::M)){
            if(InStreet()||Hit(EKeys::M))Reset(false);else Pause();
            PositionCamera();return;
        }
        if(Screen==EQalaView::Pause || Screen==EQalaView::Title){PositionCamera();return;}
        // The local browser takes focus from the Unreal window during Pixel Streaming.
        if(Screen==EQalaView::Duel && !ReturnSite && !Streaming && World->GetGameViewport() && World->GetGameViewport()->Viewport &&
            !World->GetGameViewport()->Viewport->HasFocus()){Pause();return;}
        if(Hit(EKeys::H))ShowInfo=!ShowInfo;
        float DX=0,DY=0;
        PC.GetInputMouseDelta(DX,DY);
        const double Right=double(Down(EKeys::D))-double(Down(EKeys::A));
        const double Forward=double(Down(EKeys::W))-double(Down(EKeys::S));
        const bool Fast=Down(EKeys::LeftShift)||Down(EKeys::RightShift);
        const double Pan=DX*.0027+1.6*DT*(int(Down(EKeys::Right))-int(Down(EKeys::Left)));
        const double Tilt=-DY*.0024+DT*(int(Down(EKeys::Up))-int(Down(EKeys::Down)));
        if(InStreet()){
            if(Hit(EKeys::R)) Walk.start(Screen==EQalaView::Lane);
            Walk.yaw+=Pan;
            Walk.pitch=FMath::Clamp(Walk.pitch+Tilt,-1.26,1.26);
            Debt+=DT;
            while(Debt>=1./60.){Walk.tick(Trip.Data,Forward,Right,Fast);Debt-=1./60.;}
            PositionCamera();return;
        }
        if(Screen==EQalaView::Duel){
            if(FMath::Abs(Pan)>.0005)FreeLook=1.1;
            else {
                const double FollowTime=FMath::Max(0.,DT-FreeLook);
                FreeLook=FMath::Max(0.,FreeLook-DT);
                if(Fight.mounted && FollowTime>0 && Fight.weapon!=2)
                    Yaw=Qala::Motion::followYaw(Yaw,Fight.player.yaw,FollowTime);
            }
            Yaw+=Pan;
            Pitch=FMath::Clamp(Pitch+Tilt,-.87,.86);
            Intent.yaw=Yaw;Intent.pitch=Pitch;Intent.forward=Forward;Intent.right=Right;Intent.run=Fast;
            if(Hit(EKeys::One))Intent.weapon=1;
            if(Hit(EKeys::Two))Intent.weapon=2;
            Intent.jump|=Hit(EKeys::SpaceBar);
            Intent.mount|=(!ReturnSite || bMountSent) && Hit(EKeys::F);
            Intent.attack|=Down(EKeys::LeftMouseButton)||Hit(EKeys::LeftMouseButton);
            // A press can be shorter than the fixed simulation step.
            Intent.block|=Down(EKeys::RightMouseButton)||Hit(EKeys::RightMouseButton);
            Debt+=DT;
            while(Debt>=1./60. && !Fight.result){
                const auto Before=Fight.player;
                Fight.tick(Intent);
                Motion.advance(Fight,Before,1./60.);
                Intent.jump=Intent.mount=false;
                Intent.attack=Down(EKeys::LeftMouseButton);
                Intent.block=Down(EKeys::RightMouseButton);
                Debt-=1./60.;
            }
            if(Fight.result)Screen=EQalaView::Result;
        }else Motion.advance(Fight,Fight.player,DT);
        ArtTime+=DT;
        const bool Animate=ArtTime>=1./30.;
        if(Animate)ArtTime=FMath::Fmod(ArtTime,1./30.);
        UpdateActors(Animate);
        PositionCamera(DT);
        if(ReturnSite && Screen==EQalaView::Duel && Fight.elapsed>0 && !Fight.result){
            // A ticking court alone cannot prove the returned controller works.
            // Require the normal F binding to mount the horse after Enter.
            if(!bMountSent){
                QalaSendKey(PC,EKeys::F,IE_Pressed);
                bMountSent=true;
                return;
            }
            if(!Fight.mounted)return;
            QalaSendKey(PC,EKeys::F,IE_Released);
            UE_LOG(LogTemp,Display,TEXT("QALA_DUEL_MOUNTED %d"),ReturnSite);
            UE_LOG(LogTemp,Display,TEXT("QALA_CITY_RETURN_OK %d"),ReturnSite);
            ReturnSite=0;
            FPlatformMisc::RequestExit(false);
        }
    }
    bool Smoke()
    {
        if(!Street(false))return false;
        for(int I=0;I<180;++I)Walk.tick(Trip.Data,1.,0.,true);
        if(Walk.x<4. || !Street(true))return false;
        for(int I=0;I<350;++I)Walk.tick(Trip.Data,1.,0.,true);
        if(Walk.y<11.65)return false;
        Reset(true);
        Qala::Input Test;Test.mount=true;
        Fight.tick(Test);
        if(!Fight.mounted)return false;
        Test.mount=false; Test.forward=1;
        for(int I=0;I<44;++I)Fight.tick(Test);
        Motion.riding=true;UpdateActors(true); PositionCamera();
        return Fight.player.x>-6. && Fight.hp>0 && Horse.Data.seat()[11]>120;
    }
};

AQalaGameMode::AQalaGameMode()
{
    DefaultPawnClass=nullptr;
    PlayerControllerClass=AQalaController::StaticClass();
    HUDClass=AQalaHUD::StaticClass();
}
AQalaController::AQalaController()
{
    bAutoManageActiveCameraTarget=false;
}
void AQalaController::BeginPlay()
{
    Super::BeginPlay();
    if(!IsLocalController())return;
    SetInputMode(FInputModeGameOnly());
    SetShowMouseCursor(false);
    Session=new FQalaSession();
    const TCHAR* Returned=GetWorld()->URL.GetOption(TEXT("QalaReturned="),nullptr);
    if(!GIsEditor && UWorld::RemovePIEPrefix(GetWorld()->GetOutermost()->GetName())==TEXT("/Engine/Maps/Entry")
       && Session->QueueCity(GetWorld(),FPlatformMisc::GetEnvironmentVariable(TEXT("QALA_START_SITE")),
                             Returned!=nullptr,FParse::Param(FCommandLine::Get(),TEXT("QalaCitySmoke"))
                             || FParse::Param(FCommandLine::Get(),TEXT("QalaSmoke"))))return;
    const bool Ready=Session->Begin(GetWorld());
    if(!Ready){
        Session->Screen=EQalaView::Error;
        UE_LOG(LogTemp,Error,TEXT("QALA_LOAD_FAILED. Check source files and materials."));
    }
    if(Session->View)SetViewTarget(Session->View);
    const int32 Previous=Returned ? FCString::Atoi(Returned) : 0;
    if(Previous>=1 && Previous<=5)Session->Site=Previous;
    if(FParse::Param(FCommandLine::Get(),TEXT("QalaCitySmoke"))){
        const int32 Expected=QalaSmokeSite();
        if(!Ready || !FModuleManager::Get().IsModuleLoaded(FName(TEXT("BakuDrive")))){
            UE_LOG(LogTemp,Error,TEXT("QALA_CITY_MISSING")); FPlatformMisc::RequestExit(false);
        }else if(Expected<1 || Expected>5 ||
                 UWorld::RemovePIEPrefix(GetWorld()->GetOutermost()->GetName())!=TEXT("/Engine/Maps/Entry")){
            QalaSmokeFailed(TEXT("unexpected start map or site"));
        }else if(Returned){
            if(Previous!=Expected || Session->Screen!=EQalaView::Title){
                QalaSmokeFailed(TEXT("incorrect return"));
            }else{
                Session->ReturnSite=Previous;
            }
        }else {Session->SmokeSite=Expected;}
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("QalaSmoke"))){
        if(Ready && Session->Smoke()){UE_LOG(LogTemp,Display,TEXT("QALA_SMOKE_PASS"));}
        else {UE_LOG(LogTemp,Error,TEXT("QALA_SMOKE_FAILED"));}
        FPlatformMisc::RequestExit(false);
    }
}
void AQalaController::PlayerTick(float DeltaTime)
{
    Super::PlayerTick(DeltaTime);
    if(Session)Session->Step(*this,DeltaTime);
}
void AQalaController::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    delete Session;
    Session=nullptr;
    Super::EndPlay(EndPlayReason);
}

void AQalaHUD::DrawHUD()
{
    Super::DrawHUD();
    auto* PC=Cast<AQalaController>(GetOwningPlayerController());
    if(!Canvas || !PC || !PC->Session || !GEngine)return;
    FQalaSession& S=*PC->Session;
    const float Scale=FMath::Min(float(Canvas->SizeX)/1280.f,float(Canvas->SizeY)/720.f);
    if(Scale<=0)return;
    const float W=Canvas->SizeX/Scale,H=Canvas->SizeY/Scale,C=W*.5f;
    const FLinearColor Ink(.009f,.017f,.022f,.86f),Paper(.99f,.93f,.77f),Gold(1.f,.63f,.21f),Red(.77f,.115f,.073f);
    const FLinearColor Jade(.13f,.62f,.51f),Soft(.71f,.77f,.76f);
    UFont* Font=GEngine->GetMediumFont();
    auto Rect=[&](float X,float Y,float L,float High,FLinearColor Color){
        DrawRect(Color,X*Scale,Y*Scale,L*Scale,High*Scale);
    };
    auto Label=[&](const FString& Text,float X,float Y,float Size,FLinearColor Color,bool Center=false){
        float TW=0,TH=0;
        if(Center)GetTextSize(Text,TW,TH,Font,Scale*Size);
        DrawText(Text,Color,X*Scale-.5f*TW,Y*Scale,Font,Size*Scale,false);
    };
    auto Banner=[&](const FString& Head,const FString& Body){
        Rect(C-362,H*.5f-71,724,142,Ink);Rect(C-362,H*.5f-71,724,2,Gold);
        Label(Head,C,H*.5f-46,1.9f,Paper,true);
        Label(Body,C,H*.5f+15,.98f,Gold,true);
    };
    if(S.Screen==EQalaView::CityStart){
        Banner(TEXT("Bakı yüklənir"),S.Location());
        return;
    }
    if(S.Screen==EQalaView::Error){
        Banner(TEXT("Səhnə yüklənmədi"),S.Yard.Component && S.Guard.Component?
               TEXT("M   Meydana qayıt     /     Saved/Logs jurnalını yoxla"):
               TEXT("U   Bakı şəhəri     /     Baslat.cmd --prepare"));
        Label(S.CityStatus.IsEmpty()?S.Location():S.CityStatus,C,H*.5f+85,.94f,Paper,true);
        return;
    }
    if(S.Screen==EQalaView::Title){
        const float Panel=W-530.f;
        Rect(Panel,H-339,494,319,Ink);Rect(Panel,H-339,3,319,Gold);
        Label(TEXT("BAKI     /     QALA MEYDANI"),Panel+28,H-317,.94f,Gold);
        Label(TEXT("Qala qapısı"),Panel+28,H-286,2.65f,Paper);
        Label(TEXT("ENTER      Döyüşə başla"),Panel+28,H-210,1.22f,Paper);
        Label(TEXT("B               İçərişəhəri gəz"),Panel+28,H-171,1.04f,Soft);
        Label(TEXT("V               OldCity küçəsi"),Panel+28,H-141,1.04f,Soft);
        Label(TEXT("K               Bakı xəritəsi"),Panel+28,H-111,1.04f,Soft);
        Label(S.Location(),Panel+28,H-79,.96f,Gold);
        Label(S.CityStatus.IsEmpty()?FString(TEXT("U               Bakı şəhəri   ·   F10 ilə geri qayıt")):S.CityStatus,Panel+28,H-48,.81f,Soft);
        return;
    }
    if(S.InStreet()){
        if(!S.ShowInfo)return;
        Rect(30,30,288,51,Ink);Rect(30,30,3,51,Gold);
        Label(S.Walk.lane?TEXT("OldCity   /   24 m"):TEXT("İçərişəhər"),49,44,1.15f,Paper);
        if(S.Walk.lane)Label(TEXT("Baku Drive by orzazade   ·   github.com/orzazade/baku-drive"),30,89,.78f,Paper);
        Rect(C-390,H-71,780,44,Ink);
        Label(TEXT("WASD   Gəz      Shift   Qaç      Siçan   Bax      R   İlk baxış      H   Gizlət      Esc   Menyu"),C,H-58,.92f,Paper,true);
        return;
    }
    if(S.Screen==EQalaView::Pause){
        Banner(TEXT("Fasilə"),TEXT("Enter   Davam et       R   Yenidən başla       M   Menyu"));return;
    }
    const Qala::Duel& D=S.Fight;
    if(S.Screen==EQalaView::Result){
        const TCHAR* Result[]={TEXT(""),TEXT("Qələbə"),TEXT("Məğlubiyyət"),TEXT("Meydan sənindir"),
            TEXT("Qarovulçu meydanı aldı"),TEXT("Vaxt bitdi"),TEXT("Heç-heçə")};
        Banner(Result[D.result],TEXT("R   Yenidən başla          M   Menyu"));return;
    }
    // Keep the arrow aligned with the ballistic simulation, including the release angle.
    for(const auto& A:D.arrows){
        if(!A.life)continue;
        FVector2D Start,End;
        const FVector P=100.*FVector(A.x,A.y,A.z);
        const FVector Tail=P-FVector(A.vx,A.vy,A.vz).GetSafeNormal()*75.;
        if(PC->ProjectWorldLocationToScreen(P,End,true)&&PC->ProjectWorldLocationToScreen(Tail,Start,true)){
            DrawLine(float(Start.X),float(Start.Y),float(End.X),float(End.Y),Gold,Scale*2.2f);
        }
    }
    if(!S.ShowInfo)return;
    Rect(26,24,280,66,Ink);Rect(W-306,24,280,66,Ink);
    Label(FString::Printf(TEXT("Süvari     %d / 140"),D.hp),43,35,1.f,Paper);
    Label(FString::Printf(TEXT("Qarovulçu     %d / 94"),D.enemyHp),W-289,35,1.f,Paper);
    Rect(43,67,246,6,Ink);Rect(43,67,246.f*D.hp/140.f,6,Jade);
    Rect(W-289,67,246,6,Ink);Rect(W-289,67,246.f*D.enemyHp/94.f,6,Red);
    Rect(C-236,24,472,66,Ink);
    const int32 Seconds=FMath::Max(0,360-int32(D.elapsed));
    const FString Status=D.contested?TEXT("Meydan uğrunda döyüş"):D.owner==1?TEXT("Meydan səndədir"):
        D.owner==-1?TEXT("Qarovulçu meydandadır"):TEXT("Meydanda 30 saniyə tək qal");
    Label(FString::Printf(TEXT("%02d:%02d     %s     %02d/30"),Seconds/60,Seconds%60,*Status,int32(D.hold)),C,36,.98f,Paper,true);
    Rect(C-212,67,424,6,Ink);Rect(C-212,67,424.f*float(D.hold/30.),6,D.owner==1?Jade:Red);
    if(D.bowAim()){
        const FVector Muzzle=QalaVisual::Position(D.player)+FVector(0,0,D.mounted?233:141);
        const FVector Heading=FRotator(FMath::RadiansToDegrees(S.Pitch),FMath::RadiansToDegrees(S.Yaw),0).Vector();
        const double Speed=(18.+10.*D.draw)*100.;
        // Predict a point on the current trajectory at 12 m. No homing or target data.
        const double T=1200./Speed;
        FVector2D Mark;
        if(PC->ProjectWorldLocationToScreen(Muzzle+Heading*1200.-FVector(0,0,490.5*T*T),Mark,true)){
            const float X=float(Mark.X)/Scale,Y=float(Mark.Y)/Scale;
            Rect(X-10,Y,20,1.6f,Paper);Rect(X,Y-10,1.6f,20,Paper);
            Rect(X-26,Y+18,52,4,Ink);Rect(X-26,Y+18,52.f*float(D.draw),4,Gold);
        }
    }
    const TCHAR* Use=D.mounted && D.draw>0?TEXT("Sağ klik   Ləğv et"):
        D.mounted?(D.canDismount()?TEXT("F   Atdan en"):TEXT("Enmək üçün dayan")):
        (D.canMount()?TEXT("F   Ata min"):TEXT("Shift   Qaç"));
    Rect(26,H-82,315,55,Ink);
    Label(FString::Printf(TEXT("%s     /     %s"),D.weapon==1?TEXT("Qılınc"):TEXT("Yay"),Use),42,H-65,.99f,Gold);
    Rect(W-396,H-82,370,55,Ink);
    Label(FString::Printf(TEXT("1   Qılınc     2   Yay   ·   %d ox     Esc   Fasilə"),D.ammo),W-378,H-65,.93f,Paper);
    if(D.elapsed<10.){
        Rect(C-241,H-143,482,43,Ink);
        Label(TEXT("WASD  Hərəkət     Sol klik  Hücum     Sağ klik  Müdafiə"),C,H-132,.89f,Paper,true);
    }
}

void UQalaReturnSubsystem::Tick(float DeltaTime)
{
    UWorld* Active=GetWorld();
    if (!Active || !Active->IsGameWorld() || bReturning) return;
    APlayerController* Owner=Active->GetFirstPlayerController();
    if (!Owner || !Owner->IsLocalController()) return;
    const bool Testing=FParse::Param(FCommandLine::Get(),TEXT("QalaCitySmoke"));
    const bool ReturnPressed=Owner->WasInputKeyJustPressed(EKeys::F10);
    if (!Testing && !ReturnPressed) return;
    if (UWorld::RemovePIEPrefix(Active->GetOutermost()->GetName())!=TEXT("/Game/City/Baku")) return;
    const int32 Site=FCString::Atoi(Active->URL.GetOption(TEXT("QalaSite="),TEXT("1")));
    if (Testing) {
        if (Site!=QalaSmokeSite() || Active->GetTimeSeconds()>90.f) {
            QalaSmokeFailed(TEXT("wrong site or city timeout"));
            return;
        }
        if (!bSmokeSentReturn) {
            const ACharacter* Walker=Cast<ACharacter>(Owner->GetPawn());
            const UCharacterMovementComponent* Move=Walker ? Walker->GetCharacterMovement() : nullptr;
            const bool Grounded=Move && Move->IsMovingOnGround() && Move->CurrentFloor.IsWalkableFloor()
                && Owner->GetViewTarget()==Walker;
            if(SmokeWalkAt<0.f){
                if(!Grounded || Move->Velocity.Size2D()>5.0 || Owner->IsInputKeyDown(EKeys::W)){
                    StableGroundSeconds=0.f;
                    return;
                }
                StableGroundSeconds+=FMath::Min(DeltaTime,.1f);
                if(StableGroundSeconds<.5f || Active->GetTimeSeconds()<12.f)return;
                // OpenLevel can fall back to the default mode if a blueprint
                // class is missing even though the package itself exists.
                const AGameModeBase* Mode=Active->GetAuthGameMode();
                if(!Mode || Mode->GetClass()->GetPathName()!=
                   TEXT("/Game/VehicleTemplate/Blueprints/BP_VehicleAdvGameMode.BP_VehicleAdvGameMode_C")){
                    QalaSmokeFailed(TEXT("unexpected city game mode"));
                    return;
                }
                SmokeWalker=Owner->GetPawn();
                SmokeStart=Walker->GetActorLocation();
                const double Heading=Owner->GetControlRotation().Yaw;
                SmokeForward=FRotator(0.,Heading,0.).Vector();
                UE_LOG(LogTemp,Display,TEXT("QALA_CITY_ON_GROUND %d X=%.2f Y=%.2f Z=%.2f YAW=%.3f"),
                       Site,SmokeStart.X/100.,SmokeStart.Y/100.,SmokeStart.Z/100.,Heading);
                SmokeWalkAt=Active->GetTimeSeconds();
                QalaSendKey(*Owner,EKeys::W,IE_Pressed);
                return;
            }
            if(!Grounded || Owner->GetPawn()!=SmokeWalker.Get() || Active->GetTimeSeconds()-SmokeWalkAt>6.f){
                QalaSendKey(*Owner,EKeys::W,IE_Released);
                QalaSmokeFailed(TEXT("pedestrian blocked, changed or lost ground during W"));
                return;
            }
            const FVector At=Walker->GetActorLocation();
            const FVector Travel=At-SmokeStart;
            const double Forward=FVector::DotProduct(Travel,SmokeForward);
            if(!Owner->IsInputKeyDown(EKeys::W) || Forward<103.0 || Move->Velocity.Size2D()<20.)return;
            QalaSendKey(*Owner,EKeys::W,IE_Released);
            if(Forward>298.0 || FMath::Abs(Travel.Z)>98.0 ||
               FMath::Abs(Travel.Y*SmokeForward.X-Travel.X*SmokeForward.Y)>63.0){
                QalaSmokeFailed(TEXT("unexpected displacement during W"));
                return;
            }
            UE_LOG(LogTemp,Display,TEXT("QALA_CITY_WALKED %d X=%.2f Y=%.2f Z=%.2f"),
                   Site,At.X/100.,At.Y/100.,At.Z/100.);
            QalaSendKey(*Owner,EKeys::F10,IE_Pressed);
            bSmokeSentReturn=true;
            return;
        }
    }
    // Both manual and automated travel require an actual controller F10 edge.
    if (!ReturnPressed) return;
    if (Testing) QalaSendKey(*Owner,EKeys::F10,IE_Released);
    UE_LOG(LogTemp,Display,TEXT("QALA_CITY_F10 %d"),Site);
    bReturning=true;
    UGameplayStatics::OpenLevel(Active,FName(TEXT("/Engine/Maps/Entry")),true,
        FString::Printf(TEXT("game=/Script/QalaQapisi.QalaGameMode?QalaReturned=%d"),Site));
}
