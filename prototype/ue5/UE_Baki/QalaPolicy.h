#pragma once
// This file requires no engine headers. The same policy is tested independently.
namespace QalaCity
{
    // These switches affect the generated project only. The source assets stay intact.
    constexpr bool BusesEnabled() { return false; }
    constexpr bool CiviliansEnabled() { return false; }

    constexpr bool RemoveParking(bool InCarKit, bool Recognised, bool BusPrefix, bool ExactBus)
    {
        // A sign or shelter can share the CityBus prefix. Only clear the bus itself.
        return InCarKit && (BusPrefix ? ExactBus && !BusesEnabled() : Recognised);
    }
    constexpr bool CanScheduleBus(int Bus, int Rank, int Required, float Draw, float Share)
    {
        return BusesEnabled() && Bus >= 0 && Rank >= Required && Draw < Share;
    }
    constexpr bool EnoughSpace(double SquareCentimetres)
    {
        return SquareCentimetres > 2400.0 * 2400.0;
    }
}
