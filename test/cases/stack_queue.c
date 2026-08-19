#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

#define STACK_CAP 16
#define QUEUE_CAP 8

typedef struct {
    int data[STACK_CAP];
    int top;
} Stack;

typedef struct {
    int data[QUEUE_CAP];
    int head;
    int tail;
    int size;
} Queue;

void stack_init(Stack *s) { s->top = 0; }

void stack_push(Stack *s, int v) { s->data[s->top++] = v; }

int stack_pop(Stack *s) { return s->data[--s->top]; }

void queue_init(Queue *q) {
    q->head = 0;
    q->tail = 0;
    q->size = 0;
}

void queue_push(Queue *q, int v) {
    q->data[q->tail] = v;
    q->tail = (q->tail + 1) % QUEUE_CAP;
    q->size++;
}

int queue_pop(Queue *q) {
    int v = q->data[q->head];
    q->head = (q->head + 1) % QUEUE_CAP;
    q->size--;
    return v;
}

int main() {
    Stack s;
    stack_init(&s);
    for (int i = 1; i <= 5; i++) stack_push(&s, i * 3);
    int p1 = stack_pop(&s);
    int p2 = stack_pop(&s);
    int p3 = stack_pop(&s);
    printf("pop %d %d %d\n", p1, p2, p3);
    stack_push(&s, 100);
    int p4 = stack_pop(&s);
    int p5 = stack_pop(&s);
    printf("pop %d %d\n", p4, p5);

    Queue q;
    queue_init(&q);
    for (int i = 0; i < 6; i++) queue_push(&q, i);
    int q1 = queue_pop(&q);
    int q2 = queue_pop(&q);
    printf("q %d %d\n", q1, q2);
    queue_push(&q, 6);
    queue_push(&q, 7);
    queue_push(&q, 8);
    int q3 = queue_pop(&q);
    int q4 = queue_pop(&q);
    int q5 = queue_pop(&q);
    int q6 = queue_pop(&q);
    int q7 = queue_pop(&q);
    int q8 = queue_pop(&q);
    printf("q %d %d %d %d %d %d\n", q3, q4, q5, q6, q7, q8);
    return 0;
}
