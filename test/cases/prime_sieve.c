#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void BEGIN_OF_CUSTOM_CODE() {}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    if (n < 2) n = 2;
    unsigned char *sieve = (unsigned char *)malloc((size_t)n + 1);
    memset(sieve, 1, (size_t)n + 1);
    sieve[0] = 0;
    sieve[1] = 0;
    for (int i = 2; i * i <= n; i++) {
        if (sieve[i]) {
            for (int j = i * i; j <= n; j += i) sieve[j] = 0;
        }
    }
    int count = 0;
    int first = -1;
    int last = -1;
    for (int i = 2; i <= n; i++) {
        if (sieve[i]) {
            if (count == 0) first = i;
            last = i;
            count++;
        }
    }
    printf("count=%d first=%d last=%d\n", count, first, last);
    free(sieve);
    return 0;
}
