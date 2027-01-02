#pragma once
#include "QalaVisual.h"
#include "GameFramework/PlayerController.h"
#include "InputCoreTypes.h"
#include "QalaFoley.h"
#include "QalaInspectView.h"
#include "Math/RotationMatrix.h"
#include "Components/AudioComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundWaveProcedural.h"

// A private, local display prop. The gloves, body and moving magazine are
// baked into one QGM/QAN pair. No game inventory, pawn sockets or collision.
struct FQalaInspection
{
    QalaVisual::Model Rig;
    TWeakObjectPtr<UProceduralMeshComponent> Live;
    int32 Choice=-1;
    double Life=0.,Elapsed=-1.,Scale=1.,Offset=0.;
    FString Caption;
    QalaInspect::View View;
    bool bShort=false,bPreview=false,bGrasp=false;
    QalaInspect::Preview Preview;
    FTransform BaseInverse=FTransform::Identity;
    FTransform From=FTransform::Identity;
    FTransform Motion=FTransform::Identity;
    static FTransform TransformBasis(const QalaInspect::Preview::Basis& B)
    {
        const FVector X(B.x[0],B.x[1],B.x[2]),Y(B.y[0],B.y[1],B.y[2]);
        const FVector Location(B.p[0],B.p[1],B.p[2]);
        return FTransform(FRotationMatrix::MakeFromXY(X,Y).ToQuat(),Location);
    }
    static constexpr double ClipSeconds=3.2;

    TWeakObjectPtr<UAudioComponent> Player;
    TArray<uint8> Track;
    void Silence()
    {
        if(Player.IsValid())Player->Stop();
        Player.Reset();
    }
    void Sound(UWorld* World)
    {
        Silence();
        const auto PCM=QalaFoley::read(Track.GetData(),Track.Num());
        if(!PCM.bytes)return;
        auto* Wave=NewObject<USoundWaveProcedural>();
        Wave->SetSampleRate(44100);
        Wave->NumChannels=2;
        Wave->Duration=PCM.count/176400.f;
        Wave->bLooping=false;
        Wave->QueueAudio(PCM.bytes,PCM.count);
        Player=UGameplayStatics::SpawnSound2D(World,Wave,.85f);
    }
    void Reset()
    {
        Silence();Track.Empty();
        if(Live.IsValid())Rig.Free();
        else Rig=QalaVisual::Model{};
        Live.Reset();
        Life=0.;Elapsed=-1.;View=QalaInspect::View{};
        bGrasp=false;bPreview=false;Preview=QalaInspect::Preview{};
        BaseInverse=From=Motion=FTransform::Identity;
    }
    bool Select(UWorld* World)
    {
        struct FItem { const TCHAR* Key; const TCHAR* Title; };
        static constexpr FItem Items[]={
            {TEXT("akm"),TEXT("AKM")},{TEXT("ak74"),TEXT("AK-74")},
            {TEXT("svd"),TEXT("SVD")},{TEXT("rpk"),TEXT("RPK")},
            {TEXT("ppsh"),TEXT("PPŞ-41")},{TEXT("pm"),TEXT("PM")}
        };
        constexpr int32 Count=UE_ARRAY_COUNT(Items);
        const bool AlreadyOpen=Live.IsValid();
        for(int32 Step=1;Step<=Count;++Step){
            const int32 Next=(Choice+Step)%Count;
            if(AlreadyOpen && Next==Choice)break;
            const FItem& Item=Items[Next];
            const FString Base=FPaths::Combine(FPaths::ProjectContentDir(),TEXT("Scene"),Item.Key);
            if(!FPaths::FileExists(Base+TEXT(".qgm")) || !FPaths::FileExists(Base+TEXT(".anim")))continue;
            QalaVisual::Model Candidate;
            if(!Candidate.Open(World,Item.Key,true) || Candidate.Data.length("idle")<=0.f ||
               Candidate.Data.length("reload")<=0.f){
                Candidate.Free();
                continue;
            }
            // Include the hands in the idle bounds. Never reframe while a
            // hand leaves the frame, or its animation would move the camera.
            double Left=0.,Right=0.;
            for(const auto& Part:Candidate.Data.sections){
                for(const auto& V:Part.vertices){
                    Left=FMath::Min(Left,double(V.x));
                    Right=FMath::Max(Right,double(V.x));
                }
            }
            const auto PriorView=View;
            Reset();
            if(AlreadyOpen)View=PriorView;
            bShort=FCString::Strcmp(Item.Key,TEXT("pm"))==0;
            Rig=MoveTemp(Candidate);
            Live=Rig.Component;
            Live->SetCastShadow(false);
            const FString Cue=Base+TEXT(".wav");
            if(FPaths::FileExists(Cue))FFileHelper::LoadFileToArray(Track,*Cue);
            Choice=Next;
            Scale=FMath::Clamp(55./FMath::Max(1.,Right-Left),.52,1.34);
            // Perspective is wider near the rear. Bias the centre slightly.
            Offset=FMath::Clamp(-.46*(Right+Left)*Scale+2.,-8.,.0);
            Caption=FString(Item.Title)+TEXT("     R  Daraq     V  Baxış     N  Model     J  Çıx");
            QalaInspect::Preview::Basis Start;
            bPreview=(FCString::Strcmp(Item.Key,TEXT("akm"))==0 ||
                      FCString::Strcmp(Item.Key,TEXT("rpk"))==0) &&
                     Preview.available(Rig.Data) && Start.sample(Rig.Data,"idle",0.f);
            if(bPreview){
                BaseInverse=TransformBasis(Start).Inverse();
                Caption+=TEXT("     P  Hərəkət");
                if(Rig.Data.length("grip")>0.f)Caption+=TEXT("     I  Tutuş");
            }
            UE_LOG(LogTemp,Display,TEXT("QALA_INSPECT %s"),Item.Key);
            return true;
        }
        return AlreadyOpen;
    }
    void Draw(const ACameraActor* Lens,APlayerController* PC,double DT,bool Replay)
    {
        Life+=DT;
        View.advance(DT);
        // Optional silent close-up. A legacy installation without this take
        // continues to use the existing clips and the same input bindings.
        const bool Grasp=bPreview && !Replay && Elapsed<0. && Rig.Data.length("grip")>0.f
            && PC->WasInputKeyJustPressed(EKeys::I);
        if(bPreview){
            const bool Cycle=!Grasp && Elapsed<0. && !Replay && PC->WasInputKeyJustPressed(EKeys::P);
            if(Preview.advance(Rig.Data,DT,Cycle,Grasp || Replay || Elapsed>=0.)){
                From=Motion;
                if(Cycle){
                    static constexpr const TCHAR* Labels[]={TEXT("Sabit"),TEXT("Nəfəs"),
                        TEXT("Yeriş"),TEXT("Qaçış"),TEXT("Dəyişmə hərəkəti")};
                    PC->ClientMessage(FString(Labels[Preview.mode]));
                }
            }
            if(Preview.mode || Preview.fade>0.){
                FTransform Target=FTransform::Identity;
                QalaInspect::Preview::Basis B;
                const float Phase=Preview.phase(Rig.Data);
                if(Preview.mode && B.sample(Rig.Data,Preview.clip(),Phase)){
                    Target=BaseInverse*TransformBasis(B);
                    if(Preview.mode==4)Target.AddToTranslation(FVector(0.,0.,Preview.switchLift(Phase)));
                }
                Motion.Blend(From,Target,Preview.weight());
            }else Motion=FTransform::Identity;
        }
        if((Replay || Grasp) && Elapsed<0.){
            Elapsed=0.;
            bGrasp=Grasp;
            if(Grasp)Silence();
            else Sound(PC->GetWorld());
        }else if(Elapsed>=0.)Elapsed+=DT;
        if(Elapsed>=0.){
            if(Elapsed>=ClipSeconds){
                Rig.Data.pose("idle",0.f);
                Silence();Elapsed=-1.;bGrasp=false;
            }else Rig.Data.pose(bGrasp?"grip":"reload",float(Elapsed/ClipSeconds));
            Rig.Display();
        }
        int32 Width=0,Height=0;
        PC->GetViewportSize(Width,Height);
        const double Aspect=Height>0 ? double(Width)/Height : 16./9.;
        const auto P=View.frame(Life,bGrasp || Elapsed<0.?0.:Elapsed/ClipSeconds,Aspect,bShort,Scale,Offset);
        const FRotator Local(P.pitch,P.yaw,P.roll);
        const FVector Grip(P.x,P.y,P.z);
        const FTransform Pose(Local,Grip,FVector(P.scale));
        Live->SetWorldTransform(Motion*Pose*Lens->GetActorTransform());
    }
};
