#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "Subsystems/WorldSubsystem.h"
#include "QalaPlay.generated.h"

struct FQalaSession;

UCLASS()
class QALAQAPISI_API AQalaGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    AQalaGameMode();
};

UCLASS()
class QALAQAPISI_API AQalaController : public APlayerController
{
    GENERATED_BODY()
public:
    AQalaController();
    virtual void BeginPlay() override;
    virtual void PlayerTick(float DeltaTime) override;
    virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;
    FQalaSession* Session = nullptr;
};

UCLASS()
class QALAQAPISI_API AQalaHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
};

// Survives controller and possession changes in the optional native city.
UCLASS()
class QALAQAPISI_API UQalaReturnSubsystem : public UTickableWorldSubsystem
{
    GENERATED_BODY()
public:
    virtual void Tick(float DeltaTime) override;
    virtual TStatId GetStatId() const override
    {
        RETURN_QUICK_DECLARE_CYCLE_STAT(UQalaReturnSubsystem, STATGROUP_Tickables);
    }
private:
    bool bSmokeSentReturn = false;
    bool bReturning = false;
    float StableGroundSeconds = 0.f;
    float SmokeWalkAt = -1.f;
    TWeakObjectPtr<APawn> SmokeWalker;
    FVector SmokeStart = FVector::ZeroVector;
    FVector SmokeForward = FVector::ZeroVector;
};
