#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

typedef struct {
    int a;
    int b;
} P;

int main() {
    P p = (P){3, 4};
    printf("%d %d\n", p.a, p.b);
    int x = 1;
    int y = 0;
    int outer = 1;
    switch (outer) {
        case 1:
            switch (x) {
                case 1: y = 11; break;
                case 2: y = 22; break;
                default: y = 99;
            }
            break;
        default:
            y = -1;
    }
    printf("%d\n", y);
    int gotoResult = 0;
    int i = 0;
top:
    i++;
    if (i < 3) goto top;
    gotoResult = i;
    printf("%d\n", gotoResult);
    return 0;
}