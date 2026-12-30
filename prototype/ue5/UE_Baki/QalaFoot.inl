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
        if (!(Range < Radius && Norm > .999 && Norm < 1.001)) continue;
        // RoomBeside traces vertically. A lateral offset perpendicular
        // to the rescue direction cannot simply be added to the distance.
        // Exclude unreachable centres and sides before ranking lanes.
        if (Pedestrian && FVector::Dist2D(Origin, Segment.At) < Skip)
        {
            if (!(Segment.Aside >= 1.0)) continue;
            const FVector Lateral(-Segment.Way.Y * Segment.Aside, Segment.Way.X * Segment.Aside, 0.0);
            const auto Reachable = [&](const FVector& Point) {
                const double Offset = FVector::Dist2D(Origin, Point);
                return Offset >= Skip && Offset < Radius;
            };
            if (!Reachable(Segment.At + Lateral) && !Reachable(Segment.At + Lateral * -1.0)) continue;
        }
        Options.push_back({Range, Index});
    }
    // Spend the same worst-case trace budget as 256 three-position lanes.
    // One-way streets have no side offsets, leaving room to try more lanes.
    constexpr std::size_t MaxPositions = 256 * 3;
    const auto Count = std::min(Options.size(), MaxPositions);
    std::size_t Attempts = 0;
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
            if (Attempts >= MaxPositions) return false;
            ++Attempts;
            const FVector Base = Segment.At + Across * (Side * Width) + FVector(0,0,45);
            const FTransform Frame(Segment.Way.ToOrientationQuat(), Base);
            FVector Start;
            if (!Host->RoomBeside(Frame, FVector::ZeroVector, Start, Pedestrian, true)) continue;
            const double Offset = FVector::Dist2D(Origin, Start);
            if (!(Offset >= Skip && Offset < Radius) ||
                GetWorld()->OverlapBlockingTestByChannel(Start, FQuat::Identity, ECC_Pawn, BodyShape, Query)) continue;

            // A capsule sweep checks for obstacles, not missing pavement.
            // Sample at 25 cm (below capsule radius) in both directions.
            // Preserve the 45 cm rise limit across each sliding metre.
            for (const double Direction : {1.0, -1.0})
            {
                FVector SweepStart = Start;
                bool Clear = true;
                double Heights[9] = {Start.Z};
                for (int32 Probe = 1; Probe <= 8; ++Probe)
                {
                    const double Step = Probe * 25.0;
                    FVector Next;
                    if (!Host->RoomBeside(Frame, FVector(Direction*Step,0,0), Next, Pedestrian, true))
                    {
                        Clear = false;
                        break;
                    }
                    // Check every pair in the last metre. A trough followed
                    // by a crest can pass both the 25 cm and 1 m comparisons.
                    for (int32 Prior = Probe > 4 ? Probe-4 : 0; Prior < Probe; ++Prior)
                    {
                        if (!(std::abs(Next.Z-Heights[Prior]) <= 45.0))
                        {
                            Clear = false;
                            break;
                        }
                    }
                    if (!Clear) break;
                    Heights[Probe] = Next.Z;
                    // Follow the sampled ground with the actual walker capsule.
                    // RoomBeside uses a smaller body and a metre-long chord
                    // can pass below the walker's head on a crest.
                    if (GetWorld()->SweepTestByChannel(SweepStart, Next, FQuat::Identity, ECC_Pawn, BodyShape, Query))
                    {
                        Clear = false;
                        break;
                    }
                    SweepStart = Next;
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
