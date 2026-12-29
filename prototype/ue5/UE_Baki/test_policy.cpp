#include "QalaPolicy.h"
#include <cassert>
int main() {
    using namespace QalaCity;
    assert(RemoveParking(true,true,false));
    assert(!RemoveParking(true,true,true));
    assert(!RemoveParking(false,true,false));
    assert(!RemoveParking(true,false,false));
    assert(!CanScheduleBus(-1,3,3,0,.05f));
    assert(!CanScheduleBus(0,2,3,0,.05f));
    assert(CanScheduleBus(0,3,3,.04f,.05f));
    assert(!CanScheduleBus(0,3,3,.05f,.05f));
    assert(!EnoughSpace(2400.*2400.));
    assert(EnoughSpace(2401.*2401.));
}
