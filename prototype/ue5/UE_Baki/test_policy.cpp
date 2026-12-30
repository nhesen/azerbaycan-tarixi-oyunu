#include "QalaPolicy.h"
#include <cassert>
int main() {
    using namespace QalaCity;
    static_assert(!BusesEnabled() && !CiviliansEnabled());
    assert(RemoveParking(true,true,false,false));
    assert(RemoveParking(true,true,true,true));
    assert(!RemoveParking(true,true,true,false));
    assert(!RemoveParking(false,true,false,false));
    assert(!RemoveParking(true,false,false,false));
    assert(!CanScheduleBus(-1,3,3,0,.05f));
    assert(!CanScheduleBus(0,2,3,0,.05f));
    assert(!CanScheduleBus(0,3,3,.04f,.05f));
    assert(!CanScheduleBus(0,5,3,0.0f,1.0f));
    assert(!CanScheduleBus(0,3,3,.05f,.05f));
    assert(!EnoughSpace(2400.*2400.));
    assert(EnoughSpace(2401.*2401.));
}
