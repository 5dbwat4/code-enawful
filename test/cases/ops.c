#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int main() {
    int i = 0;
    int j = 10;
    int acc = 0;
    int idx[4] = {1, 2, 3, 4};
    for (i = 0; i < 4; i++) {
        acc += idx[i] * 2;
    }
    int k = 0;
    while (k < 3) {
        k++;
        j -= 1;
    }
    int m = 0;
    do {
        m++;
    } while (m < 2);
    int t = (acc > 0) ? acc : -acc;
    int u = -j;
    int v = !t ? 1 : 0;
    int w1 = ~0;
    int w2 = 5 % 3;
    int w3 = 7 / 2;
    int w4 = 1 << 4;
    int w5 = 16 >> 2;
    int w6 = 6 & 3;
    int w7 = 6 | 3;
    int w8 = 6 ^ 3;
    int c1 = acc && j;
    int c2 = acc || j;
    int c3 = (acc, j, 42);
    int p = 100 ? (2, 3) : 0;
    printf("%d %d %d %d %d %d\n", acc, k, m, j, t, u);
    printf("%d %d %d %d %d %d %d %d %d\n", v, w1, w2, w3, w4, w5, w6, w7, w8);
    printf("%d %d %d %d\n", c1, c2, c3, p);
    return 0;
}