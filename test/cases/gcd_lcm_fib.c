#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

long long fib_iter(int n) {
    if (n <= 0) return 0;
    if (n == 1) return 1;
    long long a = 0;
    long long b = 1;
    for (int i = 2; i <= n; i++) {
        long long t = a + b;
        a = b;
        b = t;
    }
    return b;
}

long long nCr(int n, int k) {
    if (k < 0 || k > n) return 0;
    if (k == 0 || k == n) return 1;
    return nCr(n - 1, k - 1) + nCr(n - 1, k);
}

int main() {
    int g1 = gcd(48, 36);
    int g2 = gcd(17, 5);
    int g3 = gcd(0, 7);
    int lm = lcm(4, 6);
    printf("%d %d %d %d\n", g1, g2, g3, lm);
    for (int i = 0; i <= 10; i++) printf("%lld ", fib_iter(i));
    printf("\n");
    long long a = nCr(10, 3);
    long long b = nCr(5, 2);
    long long c = nCr(6, 0);
    long long d = nCr(6, 6);
    printf("%lld %lld %lld %lld\n", a, b, c, d);
    return 0;
}
