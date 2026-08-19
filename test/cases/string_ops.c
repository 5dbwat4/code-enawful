#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int my_strlen(const char *s) {
    int n = 0;
    while (*s) {
        s++;
        n++;
    }
    return n;
}

int my_strcmp(const char *a, const char *b) {
    while (*a && *a == *b) {
        a++;
        b++;
    }
    return (unsigned char)*a - (unsigned char)*b;
}

char *my_strcat(char *dst, const char *src) {
    char *d = dst;
    while (*d) d++;
    while ((*d = *src)) {
        d++;
        src++;
    }
    return dst;
}

void reverse_in_place(char *s) {
    int n = my_strlen(s);
    for (int i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
}

int is_palindrome(const char *s) {
    int n = my_strlen(s);
    for (int i = 0; i < n / 2; i++) {
        if (s[i] != s[n - 1 - i]) return 0;
    }
    return 1;
}

int count_words(const char *s) {
    int words = 0;
    int inword = 0;
    while (*s) {
        if (*s == ' ' || *s == '\t' || *s == '\n') {
            inword = 0;
        } else if (!inword) {
            inword = 1;
            words++;
        }
        s++;
    }
    return words;
}

int main() {
    char buf[256];
    int len = 0;
    int c;
    while ((c = getchar()) != EOF && c != '\n' && len < 255) buf[len++] = (char)c;
    buf[len] = '\0';
    char w1[64] = "hello";
    char w2[64] = "world";
    char joined[128] = "";
    my_strcat(joined, w1);
    my_strcat(joined, " ");
    my_strcat(joined, w2);
    int cl = my_strlen(buf);
    int cc = my_strcmp(w1, w2);
    int cw = count_words(buf);
    printf("len=%d cmp=%d joined=%s words=%d\n", cl, cc, joined, cw);
    reverse_in_place(buf);
    printf("rev=%s pal=%d\n", buf, is_palindrome(buf));
    return 0;
}
