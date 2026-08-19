#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int main() {
    int v = 3;
    int r = 0;
    switch (v) {
        case 1:
            r = 10;
            break;
        case 2:
        case 3:
            r = 30;
            break;
        case 4: {
            int q = 5;
            r = q;
            break;
        }
        default:
            r = -1;
    }
    printf("sw %d\n", r);

    int cnt = 0;
    goto first;
again:
    cnt += 1;
first:
    cnt += 2;
    if (cnt < 6) goto again;
    printf("got %d\n", cnt);

    int x = 0;
loop:
    x++;
    if (x < 3) goto loop;
    printf("x %d\n", x);

    for (int i = 0; i < 4; i++) {
        if (i == 1) continue;
        if (i == 3) break;
        cnt += i;
    }
    printf("cnt2 %d\n", cnt);
    return 0;
}