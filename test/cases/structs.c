#include <stdio.h>
#include <stdlib.h>

void BEGIN_OF_CUSTOM_CODE() {}

typedef struct {
    int x;
    int y;
} Point;

struct Node {
    int val;
    struct Node *next;
};

typedef union {
    int i;
    float f;
} U;

struct Bits {
    unsigned lo : 3;
    unsigned hi : 5;
};

Point make(int x, int y) {
    Point p = {x, y};
    return p;
}

int main() {
    Point p = make(3, 4);
    printf("%d %d\n", p.x, p.y);
    Point arr[2] = {{1, 2}, {3, 4}};
    printf("%d %d\n", arr[1].x, arr[1].y);
    struct Node n1 = {10, 0};
    struct Node n2 = {20, &n1};
    printf("%d %d\n", n2.val, n2.next->val);
    U u;
    u.i = 7;
    printf("%d\n", u.i);
    struct Bits b;
    b.lo = 5;
    b.hi = 3;
    int z = 0;
    z += b.lo;
    z += b.hi;
    printf("%d\n", z);
    return 0;
}