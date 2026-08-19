# code-enawful

Source-level C obfuscator that keeps the compiled output performant and
semantically identical. Ideal against AST-based anti-cheat engines and
code-copy detection.

![](./.github/assets/demo.svg)

Because no runtime behavior changes — only spelling and structure — the
binary runs at exactly the original speed, while AST-based tools and human
readers see only mangled, table-driven code.



## Usage

```sh
polymerase [options] <input.c> [-o out.c]
```

The source must contain the marker function so user code can be separated
from the standard headers:

```c
#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int main() {
    printf("hello %d\n", 42);
    return 0;
}
```

## Supported C

Full C99 plus the commonly used C11 / GNU constructs:

- loops, `switch`/`case`, `goto`/labels, `do-while`, `?:`, comma operator
- structs, unions, bit-fields, anonymous struct/union members
- `typedef` (including anonymous struct/union/enum typedefs)
- enums, `_Static_assert`, `_Generic`, `_Alignof`/`_Alignas`
- designated initializers (`[idx] = v`, `.field = v`)
- variable-length arrays, function pointers, multi-dimensional arrays
- variadic functions (`va_arg`, `...`), compound literals, globals/`static`
- `__func__` / predefined identifiers, statement expressions (`({ ... })`)

GNU inline `__asm__` statements cannot be reconstructed faithfully (clang's
JSON AST dump discards the asm template) and are rejected with a clear error.

