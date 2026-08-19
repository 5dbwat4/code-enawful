#include <stdio.h>
#include <stdarg.h>

void BEGIN_OF_CUSTOM_CODE() {}

int proto(int a);
float fwd(int x);

int vsum(int n, ...) {
    va_list ap;
    va_start(ap, n);
    int s = 0;
    for (int i = 0; i < n; i++) s += va_arg(ap, int);
    va_end(ap);
    return s;
}

int proto(int a) { return a * 2; }
float fwd(int x) { return x * 0.5; }

int main() {
    printf("%d %d %.1f\n", vsum(4, 1, 2, 3, 4), proto(5), fwd(8));
    return 0;
}