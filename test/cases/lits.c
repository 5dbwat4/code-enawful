#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int main() {
    char nl = '\n';
    char tab = '\t';
    char quote = '\'';
    char bs = '\\';
    char nul = '\0';
    double d1 = 3.14;
    double d2 = 1.5e3;
    float f = 2.5f;
    long double ld = 1.25;
    int hex = 0x1F;
    int oct = 077;
    long big = 281474976710655L;
    unsigned long long h = 18446744073709551615ULL;
    char *s = "hello\nworld";
    char *s2 = "a" "b";
    printf("%c%c%c%c%c\n", nl, tab, quote, bs, nul);
    printf("%.2f %.1f %.1f %.1Lf\n", d1, d2, f, ld);
    printf("%d %d %ld %llu\n", hex, oct, big, h);
    printf("%s|%s\n", s, s2);
    double ratio = d1 / d2;
    int cmp = d1 < d2;
    printf("%.4f %d\n", ratio, cmp);
    return 0;
}