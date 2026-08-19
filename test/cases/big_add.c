#include <stdio.h>
#include <string.h>

void BEGIN_OF_CUSTOM_CODE() {}

#define MAXD 64

void rev(char *s) {
    int n = strlen(s);
    for (int i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
}

void big_add(const char *a, const char *b, char *out) {
    char ra[MAXD + 1];
    char rb[MAXD + 1];
    char res[MAXD + 2];
    int la = strlen(a);
    int lb = strlen(b);
    strcpy(ra, a);
    rev(ra);
    strcpy(rb, b);
    rev(rb);
    int carry = 0;
    int i = 0;
    int max = la > lb ? la : lb;
    for (; i < max; i++) {
        int da = i < la ? ra[i] - '0' : 0;
        int db = i < lb ? rb[i] - '0' : 0;
        int s = da + db + carry;
        res[i] = (char)('0' + s % 10);
        carry = s / 10;
    }
    if (carry) res[i++] = '1';
    res[i] = '\0';
    rev(res);
    strcpy(out, res);
}

void big_sub(const char *a, const char *b, char *out) {
    char ra[MAXD + 1];
    char rb[MAXD + 1];
    char res[MAXD + 2];
    int la = strlen(a);
    int lb = strlen(b);
    strcpy(ra, a);
    rev(ra);
    strcpy(rb, b);
    rev(rb);
    int borrow = 0;
    int i = 0;
    for (; i < la; i++) {
        int da = ra[i] - '0' - borrow;
        int db = i < lb ? rb[i] - '0' : 0;
        if (da < db) {
            da += 10;
            borrow = 1;
        } else {
            borrow = 0;
        }
        res[i] = (char)('0' + (da - db));
    }
    while (i > 1 && res[i - 1] == '0') i--;
    res[i] = '\0';
    rev(res);
    strcpy(out, res);
}

int main() {
    char out[MAXD + 2];
    big_add("999999999999", "1", out);
    printf("%s\n", out);
    big_add("12345678901234567890", "98765432109876543210", out);
    printf("%s\n", out);
    big_sub("1000000000000", "1", out);
    printf("%s\n", out);
    big_sub("1000", "1", out);
    printf("%s\n", out);
    big_add("0", "0", out);
    printf("%s\n", out);
    big_sub("5", "5", out);
    printf("%s\n", out);
    return 0;
}
