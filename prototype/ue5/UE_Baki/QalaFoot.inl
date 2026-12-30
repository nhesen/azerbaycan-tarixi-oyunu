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
    struct FQalaChoice { double Score; int32 Index; FVector Point; };
    std::vector<FQalaChoice> Options;
    for (int32 Index = 0; Index < Lanes.Num(); ++Index)
    {
        const auto& Segment = Lanes[Index];
        const double Norm = Segment.Way.X * Segment.Way.X + Segment.Way.Y * Segment.Way.Y;
        if (!(Norm > .999 && Norm < 1.001)) continue;
        // A road can enter the search disk from either direction. Cull
        // by its XY bounds, never by the distance to its first vertex.
        const auto& D = Segment.QalaDelta;
        const double X = Segment.At.X-Origin.X, Y = Segment.At.Y-Origin.Y;
        if ((X >= Radius && X+D.X >= Radius) || (X <= -Radius && X+D.X <= -Radius) ||
            (Y >= Radius && Y+D.Y >= Radius) || (Y <= -Radius && Y+D.Y <= -Radius)) continue;
        // The map pins have no elevation. Prefer the nearest street in XY
        // on entry. R must still account for stacked roads at different Z.
        const auto AddPoint = [&](const FVector& Point) {
            const double Flat = FVector::Dist2D(Origin, Point);
            const double Range = Pedestrian ? FVector::Dist(Origin, Point) : Flat;
            if (!(Range < Radius && std::abs(Point.Z-Origin.Z) < Radius)) return;
            if (Pedestrian && Flat < Skip)
            {
                if (!(Segment.Aside >= 1.0)) return;
                const FVector Lateral(-Segment.Way.Y * Segment.Aside, Segment.Way.X * Segment.Aside, 0.0);
                const auto Reachable = [&](const FVector& SidePoint) {
                    const double Offset = FVector::Dist2D(Origin, SidePoint);
                    return Offset >= Skip && Offset < Radius;
                };
                if (!Reachable(Point + Lateral) && !Reachable(Point + Lateral * -1.0)) return;
            }
            Options.push_back({Range, Index, Point});
        };
        AddPoint(Segment.At);
        // Project onto the finite street in the source east/south frame.
        // Interpolate the road's own Z, including ramps and overpasses.
        const double Length2 = D.X * D.X + D.Y * D.Y;
        if (Length2 > 0.0)
        {
            const double Dot = (Origin.X-Segment.At.X)*D.X + (Origin.Y-Segment.At.Y)*D.Y;
            const double T = std::clamp(Dot / Length2, 0.0, 1.0);
            if (T*T*Length2 >= 1.0) AddPoint(Segment.At + D*T);
        }
    }
    // Limit candidate placements to the original 256 three-position lanes.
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
    bool HaveExit = false;
    double ScoreLimit = Radius, OffsetLimit = Radius;
    std::size_t AttemptLimit = MaxPositions;
    for (std::size_t I = 0; I < Count; ++I)
    {
        if (HaveExit && Options[I].Score > ScoreLimit) break;
        const auto& Segment = Lanes[Options[I].Index];
        const FVector Across(-Segment.Way.Y, Segment.Way.X, 0.0);
        const double Width = Segment.Aside;
        for (const double Side : {0.0, 1.0, -1.0})
        {
            if (Side != 0.0 && Width < 1.0) continue;
            if (Attempts >= AttemptLimit) return HaveExit;
            ++Attempts;
            const FVector Base = Options[I].Point + Across * (Side * Width) + FVector(0,0,45);
            const FTransform Frame(Segment.Way.ToOrientationQuat(), Base);
            FVector Start;
            if (!Host->RoomBeside(Frame, FVector::ZeroVector, Start, Pedestrian, true)) continue;
            const double Offset = FVector::Dist2D(Origin, Start);
            if (!(Offset >= Skip && Offset < Radius && Offset <= OffsetLimit) ||
                GetWorld()->OverlapBlockingTestByChannel(Start, FQuat::Identity, ECC_Pawn, BodyShape, Query)) continue;

            // Keep the first safe 2 m exit for narrow streets. At a city
            // entrance, prefer a nearby spot where the first 25 cm step
            // backwards and to either side also has ground and clearance.
            const auto PreferOpen = [&](const FVector& Heading) {
                const FTransform Pose(Heading.ToOrientationQuat(), Start);
                if (!HaveExit)
                {
                    Result = Pose;
                    HaveExit = true;
                    if (Pedestrian || (I+1 == Count && Width < 1.0)) return true;
                    ScoreLimit = Options[I].Score + 200.0;
                    OffsetLimit = Offset + 200.0;
                    AttemptLimit = std::min(MaxPositions, Attempts + 8);
                }
                const FTransform View(Heading.ToOrientationQuat(), Base);
                for (const FVector& Step : {FVector(-25,0,0), FVector(0,-25,0), FVector(0,25,0)})
                {
                    FVector Next;
                    if (!Host->RoomBeside(View, Step, Next, nullptr, true) ||
                        !(std::abs(Next.Z-Start.Z) <= 45.0) ||
                        GetWorld()->SweepTestByChannel(Start, Next, FQuat::Identity, ECC_Pawn, BodyShape, Query))
                        return false;
                }
                Result = Pose;
                return true;
            };

            // Arrive looking at the chosen landmark, not at an arbitrary
            // one-way heading. The same 2 m pavement check is mandatory.
            // R rescues face along a street rather than back at the obstacle.
            if (!Pedestrian && Offset > 200.0)
            {
                const FVector Aim((Origin.X-Start.X)/Offset, (Origin.Y-Start.Y)/Offset, 0.0);
                const FTransform View(Aim.ToOrientationQuat(), Base);
                if (QalaFootAhead(View, FVector::ZeroVector, Start, nullptr, 1.0))
                {
                    if (PreferOpen(Aim)) return true;
                    continue;
                }
            }

            // A capsule sweep checks for obstacles, not missing pavement.
            // Sample at 25 cm (below capsule radius) in both directions.
            // Preserve the 45 cm rise limit across each sliding metre.
            for (const double Direction : {1.0, -1.0})
            {
                if (QalaFootAhead(Frame, FVector::ZeroVector, Start, Pedestrian, Direction))
                {
                    if (PreferOpen(Segment.Way*Direction)) return true;
                    break;
                }
            }
        }
    }
    return HaveExit;
}

// Frame and Offset match the RoomBeside call that produced Start. Test only
// the actual heading at handoff, even if the opposite direction is clear.
bool UBakuHelp::QalaFootAhead(const FTransform& Frame, const FVector& Offset, const FVector& Start,
                             const AActor* Pedestrian, double Direction) const
{
    const auto* Host = Cast<ABakuDrivePawn>(GetOwner());
    if (!Host || !GetWorld()) return false;
    FCollisionQueryParams Query(NAME_None, false, Host);
    if (Pedestrian) Query.AddIgnoredActor(Pedestrian);
    const auto BodyShape = FCollisionShape::MakeCapsule(30.0f, 90.0f);
    FVector SweepStart = Start;
    double Heights[9] = {Start.Z};
    for (int32 Probe = 1; Probe <= 8; ++Probe)
    {
        const FVector Local = Offset + FVector(Direction * Probe * 25.0, 0, 0);
        FVector Next;
        if (!Host->RoomBeside(Frame, Local, Next, Pedestrian, true)) return false;
        // A trough followed by a crest can pass endpoint-only comparisons.
        for (int32 Prior = Probe > 4 ? Probe-4 : 0; Prior < Probe; ++Prior)
        {
            if (!(std::abs(Next.Z-Heights[Prior]) <= 45.0)) return false;
        }
        Heights[Probe] = Next.Z;
        // RoomBeside uses a smaller body and a metre-long chord can pass below the head.
        if (GetWorld()->SweepTestByChannel(SweepStart, Next, FQuat::Identity, ECC_Pawn, BodyShape, Query))
            return false;
        SweepStart = Next;
    }
    return true;
}
