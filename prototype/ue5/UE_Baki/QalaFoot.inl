// Qala's pedestrian-only road search. Included after the helper implementation.
// Data in centimetres, +X east, +Y south. No dependency on vehicle clearance.
#include <algorithm>
#include <cmath>
#include <vector>

bool UBakuHelp::QalaFootNear(const FVector& Origin, FTransform& Result, const AActor* Pedestrian) const
{
    const auto* Host = Cast<ABakuDrivePawn>(GetOwner());
    if (!Host || !GetWorld()) return false;

    // R must move the player clear of the current spot without changing districts.
    const double Radius = Pedestrian ? 4500.0 : 40000.0;
    const double Skip = Pedestrian ? 400.0 : 0.0;
    struct FQalaChoice { double Score; int32 Index; };
    std::vector<FQalaChoice> Options;
    for (int32 Index = 0; Index < Lanes.Num(); ++Index)
    {
        const auto& Segment = Lanes[Index];
        const double Range = FVector::Dist(Origin, Segment.At);
        const double Norm = Segment.Way.X * Segment.Way.X + Segment.Way.Y * Segment.Way.Y;
        if (Range < Radius && Norm > .999 && Norm < 1.001)
            Options.push_back({Range, Index});
    }
    const auto Count = std::min(Options.size(), std::size_t(256));
    std::partial_sort(Options.begin(), Options.begin()+Count, Options.end(),
        [](const FQalaChoice& A, const FQalaChoice& B) {
            return A.Score == B.Score ? A.Index < B.Index : A.Score < B.Score;
        });

    FCollisionQueryParams Query(NAME_None, false, Host);
    if (Pedestrian) Query.AddIgnoredActor(Pedestrian);
    const auto BodyShape = FCollisionShape::MakeCapsule(30.0f, 90.0f);
    for (std::size_t I = 0; I < Count; ++I)
    {
        const auto& Segment = Lanes[Options[I].Index];
        const FVector Across(-Segment.Way.Y, Segment.Way.X, 0.0);
        const double Width = Segment.Aside;
        for (const double Side : {0.0, 1.0, -1.0})
        {
            if (Side != 0.0 && Width < 1.0) continue;
            const FVector Base = Segment.At + Across * (Side * Width) + FVector(0,0,45);
            const FTransform Frame(Segment.Way.ToOrientationQuat(), Base);
            FVector Start;
            if (!Host->RoomBeside(Frame, FVector::ZeroVector, Start, Pedestrian)) continue;
            const double Offset = FVector::Dist2D(Origin, Start);
            if (!(Offset >= Skip && Offset < Radius) ||
                GetWorld()->OverlapBlockingTestByChannel(Start, FQuat::Identity, ECC_Pawn, BodyShape, Query)) continue;

            // Either direction is legal on foot. Require floor at 1 m and 2 m,
            // and sweep the full walker capsule between the probes.
            for (const double Direction : {1.0, -1.0})
            {
                FVector Prev = Start;
                bool Clear = true;
                for (const double Step : {100.0, 200.0})
                {
                    FVector Next;
                    if (!Host->RoomBeside(Frame, FVector(Direction*Step,0,0), Next, Pedestrian) ||
                        std::abs(Next.Z-Prev.Z) > 45.0 ||
                        GetWorld()->SweepTestByChannel(Prev, Next, FQuat::Identity, ECC_Pawn, BodyShape, Query))
                    {
                        Clear = false;
                        break;
                    }
                    Prev = Next;
                }
                if (Clear)
                {
                    Result = FTransform((Segment.Way*Direction).ToOrientationQuat(), Start);
                    return true;
                }
            }
        }
    }
    return false;
}
