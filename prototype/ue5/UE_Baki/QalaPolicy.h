#pragma once
// This file requires no engine headers. The same policy is tested independently.
namespace QalaCity
{
    constexpr bool RemoveParking(bool InCarKit, bool Recognised, bool CityBus)
    {
        return InCarKit && Recognised && !CityBus;
    }
    constexpr bool CanScheduleBus(int Bus, int Rank, int Required, float Draw, float Share)
    {
        return Bus >= 0 && Rank >= Required && Draw < Share;
    }
    constexpr bool EnoughSpace(double SquareCentimetres)
    {
        return SquareCentimetres > 2400.0 * 2400.0;
    }
}
