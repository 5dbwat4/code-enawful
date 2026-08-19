#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

void to_base(unsigned n, unsigned base, char *out) {
    const char *digits = "0123456789ABCDEF";
    char tmp[40];
    int i = 0;
    if (n == 0) tmp[i++] = '0';
    while (n > 0) {
        tmp[i++] = digits[n % base];
        n /= base;
    }
    int j = 0;
    while (i > 0) out[j++] = tmp[--i];
    out[j] = '\0';
}

unsigned from_base(const char *s, unsigned base) {
    unsigned n = 0;
    while (*s) {
        int d;
        if (*s >= '0' && *s <= '9') d = *s - '0';
        else if (*s >= 'A' && *s <= 'F') d = *s - 'A' + 10;
        else if (*s >= 'a' && *s <= 'f') d = *s - 'a' + 10;
        else d = 0;
        n = n * base + (unsigned)d;
        s++;
    }
    return n;
}

int main() {
    char bin[40];
    char oct[40];
    char hex[40];
    to_base(254, 2, bin);
    to_base(254, 8, oct);
    to_base(254, 16, hex);
    printf("%s %s %s\n", bin, oct, hex);
    unsigned r1 = from_base("11111110", 2);
    unsigned r2 = from_base("376", 8);
    unsigned r3 = from_base("FE", 16);
    unsigned r4 = from_base("0", 10);
    printf("%u %u %u %u\n", r1, r2, r3, r4);
    char back[40];
    to_base(0, 16, back);
    printf("%s\n", back);
    return 0;
}
