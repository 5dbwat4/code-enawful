#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

#define CAP 16

typedef struct {
    int key;
    unsigned used : 1;
} Entry;

static Entry table[CAP];

static unsigned hash(int key) {
    unsigned k = (unsigned)key;
    k ^= k >> 16;
    k *= 0x45d9f3bU;
    k ^= k >> 16;
    return k % CAP;
}

int ht_insert(int key) {
    unsigned h = hash(key);
    for (unsigned i = 0; i < CAP; i++) {
        unsigned idx = (h + i) % CAP;
        if (!table[idx].used || table[idx].key == key) {
            table[idx].key = key;
            table[idx].used = 1;
            return 1;
        }
    }
    return 0;
}

int ht_contains(int key) {
    unsigned h = hash(key);
    for (unsigned i = 0; i < CAP; i++) {
        unsigned idx = (h + i) % CAP;
        if (!table[idx].used) return 0;
        if (table[idx].key == key) return 1;
    }
    return 0;
}

int ht_remove(int key) {
    unsigned h = hash(key);
    for (unsigned i = 0; i < CAP; i++) {
        unsigned idx = (h + i) % CAP;
        if (!table[idx].used) return 0;
        if (table[idx].key == key) {
            table[idx].used = 0;
            return 1;
        }
    }
    return 0;
}

int main() {
    int keys[8] = {10, 22, 31, 4, 15, 28, 17, 88};
    for (int i = 0; i < 8; i++) ht_insert(keys[i]);
    int c1 = ht_contains(22);
    int c2 = ht_contains(31);
    int c3 = ht_contains(99);
    int c4 = ht_contains(4);
    printf("%d %d %d %d\n", c1, c2, c3, c4);
    int d1 = ht_remove(22);
    int d2 = ht_remove(5);
    printf("del22=%d del5=%d\n", d1, d2);
    int e1 = ht_contains(22);
    int e2 = ht_contains(10);
    int e3 = ht_contains(88);
    printf("after: %d %d %d\n", e1, e2, e3);
    return 0;
}
