#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

enum Color { RED, GREEN = 5, BLUE };

enum { A0, A1 = 3, A2 };

int main() {
    enum Color c = BLUE;
    int a = RED;
    int b = GREEN;
    switch (a) {
        case RED:
            printf("red\n");
            break;
        case GREEN:
            printf("green\n");
            break;
        default:
            printf("default\n");
    }
    printf("%d %d %d %d\n", a, b, c, A2);
    return 0;
}