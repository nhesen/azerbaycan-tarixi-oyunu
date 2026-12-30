#pragma once
#include "CoreMinimal.h"
#include "QalaStage.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Engine/World.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"

namespace QalaVisual
{
inline FVector Position(const Qala::Body& B) { return FVector(100*B.x,100*B.y,100*B.z); }

inline FVector ChaseArm(const FRotator& Facing,const FVector& Right,bool Bow,double SeatWeight)
{
    const double Reach=Bow?250.:410.+118.*SeatWeight;
    return -Facing.Vector()*Reach+Right*(Bow?39.:53.);
}

inline AActor* Root(UWorld* World)
{
    auto* Actor=World->SpawnActor<AActor>();
    auto* Anchor=NewObject<USceneComponent>(Actor);
    Actor->SetRootComponent(Anchor);
    Actor->AddInstanceComponent(Anchor);
    Anchor->RegisterComponent();
    return Actor;
}

template<typename T> T* Attach(AActor* Actor)
{
    auto* Component=NewObject<T>(Actor);
    Actor->AddInstanceComponent(Component);
    Component->SetupAttachment(Actor->GetRootComponent());
    Component->SetMobility(EComponentMobility::Movable);
    return Component;
}

inline void Daylight(UWorld* World, ACameraActor* Camera)
{
    auto* Host=Root(World);
    auto* Sun=Attach<UDirectionalLightComponent>(Host);
    Sun->SetRelativeRotation(FRotator(-38.,36.,0.));
    Sun->SetAtmosphereSunLight(true);
    Sun->SetLightColor(FLinearColor(1.f,.873f,.701f));
    Sun->SetIntensity(8.8f);
    Sun->SetDynamicShadowDistanceMovableLight(11500.f);
    Sun->SetDynamicShadowCascades(3);
    Sun->RegisterComponent();
    Attach<USkyAtmosphereComponent>(Host)->RegisterComponent();
    auto* Sky=Attach<USkyLightComponent>(Host);
    Sky->SetRealTimeCapture(true);
    Sky->SetIntensity(1.25f);
    Sky->RegisterComponent();
    auto* Haze=Attach<UExponentialHeightFogComponent>(Host);
    Haze->SetFogDensity(.015f);
    Haze->SetStartDistance(1900.f);
    Haze->RegisterComponent();
    auto* Lens=Camera->GetCameraComponent();
    Lens->bConstrainAspectRatio=false;
    Lens->PostProcessBlendWeight=1.f;
    auto& PP=Lens->PostProcessSettings;
    PP.bOverride_AutoExposureMinBrightness=true;
    PP.bOverride_AutoExposureMaxBrightness=true;
    PP.bOverride_AutoExposureBias=true;
    PP.AutoExposureMinBrightness=-2.f;
    PP.AutoExposureMaxBrightness=3.3f;
    PP.AutoExposureBias=.12f;
    PP.bOverride_AmbientOcclusionIntensity=true;
    PP.AmbientOcclusionIntensity=.85f;
    PP.bOverride_AmbientOcclusionRadius=true;
    PP.AmbientOcclusionRadius=135.f;
}

struct Model {
    Qala::Mesh Data;
    UProceduralMeshComponent* Component=nullptr;
    TArray<FVector> Pos,Normals;
    TArray<FProcMeshTangent> Tangents;
    TArray<FVector2D> UV;
    TArray<FColor> Colors;

    void Free()
    {
        if(Component){Component->GetOwner()->Destroy();Component=nullptr;}
        Data=Qala::Mesh{};
        Pos.Empty();Normals.Empty();Tangents.Empty();UV.Empty();Colors.Empty();
    }
    bool Open(UWorld* World,const FString& Key,bool Skin)
    {
        Free();
        const FString Path=FPaths::Combine(FPaths::ProjectContentDir(),TEXT("Scene"),Key);
        TArray<uint8> Bytes;
        if(!FFileHelper::LoadFileToArray(Bytes,*(Path+TEXT(".qgm"))) || !Data.load(Bytes.GetData(),Bytes.Num()))return false;
        if(Skin){
            if(!FFileHelper::LoadFileToArray(Bytes,*(Path+TEXT(".anim")))||!Data.animate(Bytes.GetData(),Bytes.Num()))return false;
            Data.pose("idle",0.f);
        }
        Bytes.Empty();
        Component=Attach<UProceduralMeshComponent>(Root(World));
        Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Component->SetGenerateOverlapEvents(false);
        Component->SetCanEverAffectNavigation(false);
        int32 Id=0;
        for (auto& Section:Data.sections){
            const FString PathToMaterial=FString::Printf(TEXT("/Game/Qala/I%03d.I%03d"),Section.material,Section.material);
            auto* Surface=LoadObject<UMaterialInterface>(nullptr,*PathToMaterial);
            if(!Surface){UE_LOG(LogTemp,Error,TEXT("Missing %s, launch --prepare"),*PathToMaterial);Free();return false;}
            Fill(Section);
            TArray<int32> Triangles;
            Triangles.Append(Section.indices.data(),int32(Section.indices.size()));
            Component->CreateMeshSection(Id,Pos,Triangles,Normals,UV,Colors,Tangents,false);
            Component->SetMaterial(Id,Surface);
            if(Section.tag>1) Component->SetMeshSectionVisible(Id,false);
            ++Id;
        }
        Component->RegisterComponent();
        if(!Skin){
            Data.sections.clear();
            Pos.Empty();Normals.Empty();Tangents.Empty();UV.Empty();Colors.Empty();
        }
        UE_LOG(LogTemp,Display,TEXT("Qala %s active, %d sections"),*Key,Id);
        return Id>0;
    }
    void Fill(const Qala::Section& Section)
    {
        const int32 Count=int32(Section.vertices.size());
        Pos.Reset(Count); Normals.Reset(Count); Tangents.Reset(Count); UV.Reset(Count); Colors.Reset(Count);
        for(const auto& V:Section.vertices){
            Pos.Emplace(V.x,V.y,V.z);Normals.Emplace(V.nx,V.ny,V.nz);
            Tangents.Emplace(FVector(V.tx,V.ty,V.tz),V.sign<0);
            UV.Emplace(V.u,V.v);
            Colors.Emplace(V.color[0],V.color[1],V.color[2],V.color[3]);
        }
    }
    void Place(const Qala::Body& Body) const
    {
        Component->SetWorldLocationAndRotation(Position(Body),FRotator(0,FMath::RadiansToDegrees(Body.yaw),0));
    }
    void Display(bool Bow=false,bool Mounted=false)
    {
        int32 Id=0;
        for(const auto& Section:Data.sections){
            const bool Show=Section.tag==0||(Section.tag==1&&!Bow)||(Section.tag==2&&Bow)||(Section.tag==3&&Mounted);
            if(Section.tag && Component->IsMeshSectionVisible(Id)!=Show)Component->SetMeshSectionVisible(Id,Show);
            if(Show){
                Fill(Section);
                Component->UpdateMeshSection(Id,Pos,Normals,UV,Colors,Tangents);
            }
            ++Id;
        }
    }
};
}
