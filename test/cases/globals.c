#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

static int counter = 0;
extern int extval;
int glob = 3 * 4;
int extval = 7;

int bump(void) {
    counter += 1;
    return counter;
}

int bumpstatic(void) {
    static int sc = 10;
    sc += 1;
    return sc;
}

int main() {
    printf("%d %d %d\n", glob, bump(), bump());
    printf("%d %d\n", bumpstatic(), bumpstatic());
    printf("%d\n", extval);
    return 0;
}