# Практична робота 9.2: Просунуті замикання

## Дисципліна

Основи програмування мовою JavaScript

## Тема

Просунуті замикання

## Варіант 2

Functional Toolkit

## Мета роботи

Оволодіти просунутими техніками замикань: мемоізацією, каррінгом, композицією та функціональними патернами.

## Опис проєкту

У межах практичної роботи розроблено вебзастосунок **Functional Toolkit** — набір утиліт функціонального програмування, реалізований без використання зовнішніх бібліотек.

Проєкт демонструє:

- універсальний каррінг;
- композицію функцій;
- pipeline;
- часткове застосування аргументів;
- зміну порядку аргументів;
- side effects у pipeline;
- роботу з `this`;
- мемоізацію;
- benchmark;
- unit тести.

## Функціональні вимоги

У проєкті реалізовано такі функції:

1. `curry` — універсальний каррінг;
2. `compose` / `pipe` — композиція функцій;
3. `partial` — часткове застосування аргументів;
4. `flip` — зміна порядку аргументів;
5. `tap` — side effects у pipeline.

Додатково реалізовано `memoize`, щоб продемонструвати оптимізацію через кешування результатів.

## Технічні вимоги

Проєкт відповідає таким технічним вимогам:

- підтримка довільної кількості аргументів;
- правильна робота з `this`;
- приклади практичного використання;
- порівняння з Ramda / Lodash;
- використання замикань;
- module pattern;
- IIFE;
- функціональний підхід;
- benchmark;
- unit тести.

## Module Pattern та IIFE

Усі функціональні утиліти інкапсульовані в модулі `FunctionalToolkit`.

```javascript
const FunctionalToolkit = (() => {
    // private helpers

    return {
        curry,
        compose,
        pipe,
        partial,
        flip,
        tap,
        memoize
    };
})();
```

Модуль створено через IIFE. Це дозволяє приховати внутрішні змінні та відкрити назовні тільки потрібний API.

## curry

Функція `curry` перетворює звичайну функцію з кількома аргументами на послідовність функцій, які приймають аргументи частинами.

Приклад:

```javascript
const calculateTotal = (taxRate, discount, price) => {
    return Math.round(price * (1 + taxRate) * (1 - discount));
};

const curriedTotal = FunctionalToolkit.curry(calculateTotal);

curriedTotal(0.2)(0.1)(1000);
```

Результат: функція викликається поступово, по одному аргументу.

## compose

Функція `compose` виконує композицію справа наліво.

```javascript
const result = FunctionalToolkit.compose(
    round,
    addDelivery,
    addVat
)(1200);
```

Порядок виконання:

```text
addVat → addDelivery → round
```

## pipe

Функція `pipe` виконує композицію зліва направо.

```javascript
const result = FunctionalToolkit.pipe(
    addVat,
    addDelivery,
    round
)(1200);
```

Порядок виконання:

```text
addVat → addDelivery → round
```

`pipe` зручний для читання, бо порядок функцій відповідає порядку виконання.

## partial

Функція `partial` дозволяє заздалегідь передати частину аргументів.

У проєкті також реалізовано placeholder `FunctionalToolkit.__`.

```javascript
const formatMessage = (prefix, name, status) => {
    return `${prefix}: ${name} — ${status}`;
};

const createOrderMessage = FunctionalToolkit.partial(
    formatMessage,
    "Замовлення",
    FunctionalToolkit.__,
    "опрацьовано"
);

createOrderMessage("ORD-1024");
```

Результат:

```text
Замовлення: ORD-1024 — опрацьовано
```

## flip

Функція `flip` змінює порядок аргументів на зворотний.

```javascript
const divide = (a, b) => a / b;
const flippedDivide = FunctionalToolkit.flip(divide);

flippedDivide(2, 10);
```

Фактично виконується:

```javascript
divide(10, 2);
```

## tap

Функція `tap` дозволяє виконувати side effect у pipeline, але не змінює значення, яке проходить через ланцюжок.

```javascript
const processOrders = FunctionalToolkit.pipe(
    FunctionalToolkit.tap((value) => console.log(value)),
    (items) => items.filter((item) => item.status === "paid"),
    FunctionalToolkit.tap((value) => console.log(value)),
    (items) => items.map((item) => item.customer)
);
```

`tap` використовується для логування, debug-повідомлень або проміжної перевірки даних.

## Робота з this

У реалізації `curry`, `compose`, `pipe`, `partial` і `flip` використовується `apply` / `call`, щоб зберігати правильний контекст `this`.

Приклад:

```javascript
const shopCalculator = {
    rate: 1.2,
    calculate(price, quantity) {
        return Math.round(price * quantity * this.rate);
    }
};

const curriedCalculate = FunctionalToolkit.curry(shopCalculator.calculate);

curriedCalculate.call(shopCalculator, 500)(3);
```

Результат:

```text
1800
```

## memoize

Функція `memoize` кешує результати викликів функції.

```javascript
const calculateBonus = FunctionalToolkit.memoize((amount) => {
    return amount > 1000 ? amount * 0.1 : amount * 0.05;
});

calculateBonus(2000);
calculateBonus(2000);
```

Перший виклик виконує обчислення, другий бере результат із кешу.

## Benchmark

У проєкті реалізовано benchmark для порівняння обчислення Fibonacci без мемоізації та з мемоізацією.

```javascript
memoize(fibonacci)
```

У результаті виводиться таблиця:

- операція;
- час виконання у мілісекундах;
- результат;
- статистика memoize: hits, misses, cache size.

Benchmark демонструє, що мемоізація значно оптимізує повторювані обчислення.

## Порівняння з Ramda / Lodash

### Ramda / Lodash FP

Ramda та Lodash FP — це готові бібліотеки, які містять велику кількість функціональних утиліт: `curry`, `compose`, `pipe`, `partial`, `memoize` та інші.

Переваги бібліотек:

- багато готових функцій;
- протестована реалізація;
- зручність для великих проєктів.

### Власна реалізація в цій роботі

У цьому проєкті всі утиліти реалізовано самостійно без зовнішніх бібліотек.

Мета власної реалізації:

- показати роботу замикань;
- зрозуміти принципи каррінгу;
- реалізувати композицію функцій;
- показати memoize через приватний кеш;
- продемонструвати функціональний підхід у JavaScript.

## Unit тести

У проєкті створено файл:

```text
tests.js
```

У ньому перевіряються:

- `curry`;
- підтримка `this` у `curry`;
- `pipe`;
- `compose`;
- `partial`;
- `flip`;
- `tap`;
- `memoize`.

У вебінтерфейсі є кнопка **«Запустити тести»**, яка запускає всі перевірки.

Очікуваний результат:

```text
Успішно: 8
Помилки: 0
```

## Інтерфейс програми

Вебсторінка містить:

- меню демонстрацій;
- блок результатів;
- приклади роботи функцій;
- блок порівняння з Ramda / Lodash;
- блок технічних вимог;
- benchmark;
- unit тести.

## Структура проєкту

```text
js-closures-part2-variant2/
│
├── index.html
├── style.css
├── script.js
├── tests.js
└── README.md
```

## Опис файлів

- `index.html` — структура сторінки;
- `style.css` — оформлення інтерфейсу;
- `script.js` — реалізація Functional Toolkit;
- `tests.js` — unit тести;
- `README.md` — опис проєкту.

## Використані технології

- HTML;
- CSS;
- JavaScript ES6+;
- Closures;
- IIFE;
- Module Pattern;
- Currying;
- Function Composition;
- Memoization;
- Unit Tests;
- Benchmark.

## Запуск проєкту

1. Завантажити або склонувати репозиторій.
2. Відкрити файл `index.html` у браузері.
3. Натискати кнопки демонстрацій у лівому меню.
4. Перевірити benchmark.
5. Запустити unit тести.

## GitHub Repository

Посилання на репозиторій:

```text
https://github.com/vvivchar-bit/js-closures-part2-variant2
```

## Demo video

Посилання на демонстраційне відео:

```text
https://drive.google.com/file/d/1m4yYgD-BLOIY45-dkSVJEZJP6TGol_l4/view?usp=sharing
```

## Висновок

У практичній роботі було реалізовано набір функціональних утиліт JavaScript: `curry`, `compose`, `pipe`, `partial`, `flip`, `tap` та `memoize`.

Проєкт демонструє використання просунутих патернів замикань, функціонального підходу, композиції функцій і мемоізації. Також було реалізовано підтримку `this`, unit тести та benchmark для порівняння обчислень без кешування і з кешуванням.

Робота відповідає вимогам Варіанту 2 практичної роботи 9.2.