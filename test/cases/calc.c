#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int add(int a, int b) { return a + b; }

int main() {
    int x = 3;
    int y = 4;
    int z = add(x, y) * 2;
    if (z > 10) {
        printf("big %d\n", z);
    } else {
        printf("small %d\n", z);
    }
    int w = 100 - x * y + 7;
    printf("w=%d\n", w);
    return 0;
}