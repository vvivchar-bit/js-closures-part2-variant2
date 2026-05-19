/**
 * Functional Toolkit module.
 * Створено через IIFE та module pattern.
 * Частина внутрішніх змінних і helper-функцій інкапсульована у замиканні.
 */
const FunctionalToolkit = (() => {
    const placeholder = Symbol("partial-placeholder");

    /**
     * Універсальний каррінг для функцій з довільною кількістю аргументів.
     * Зберігає context this першого виклику.
     * @param {Function} fn - Початкова функція.
     * @param {number} arity - Кількість аргументів.
     * @returns {Function} Curried function.
     */
    const curry = (fn, arity = fn.length) => {
        function curried(...args) {
            const context = this;

            if (args.length >= arity) {
                return fn.apply(context, args);
            }

            return function collectNext(...nextArgs) {
                return curried.apply(context, [...args, ...nextArgs]);
            };
        }

        return curried;
    };

    /**
     * Композиція функцій справа наліво.
     * @param  {...Function} functions - Функції для композиції.
     * @returns {Function} Composed function.
     */
    const compose = (...functions) => {
        if (functions.length === 0) {
            return (value) => value;
        }

        return function composed(...args) {
            let index = functions.length - 1;
            let result = functions[index].apply(this, args);

            for (index -= 1; index >= 0; index -= 1) {
                result = functions[index].call(this, result);
            }

            return result;
        };
    };

    /**
     * Pipeline функцій зліва направо.
     * @param  {...Function} functions - Функції для pipeline.
     * @returns {Function} Piped function.
     */
    const pipe = (...functions) => {
        if (functions.length === 0) {
            return (value) => value;
        }

        return function piped(...args) {
            let result = functions[0].apply(this, args);

            for (let index = 1; index < functions.length; index += 1) {
                result = functions[index].call(this, result);
            }

            return result;
        };
    };

    /**
     * Часткове застосування аргументів.
     * Підтримує placeholder FunctionalToolkit.__.
     * @param {Function} fn - Початкова функція.
     * @param  {...any} presetArgs - Попередньо задані аргументи.
     * @returns {Function} Partially applied function.
     */
    const partial = (fn, ...presetArgs) => {
        return function partiallyApplied(...laterArgs) {
            let laterIndex = 0;

            const finalArgs = presetArgs.map((arg) => {
                if (arg === placeholder) {
                    const value = laterArgs[laterIndex];
                    laterIndex += 1;
                    return value;
                }

                return arg;
            });

            return fn.apply(this, [...finalArgs, ...laterArgs.slice(laterIndex)]);
        };
    };

    /**
     * Змінює порядок аргументів функції на зворотний.
     * @param {Function} fn - Початкова функція.
     * @returns {Function} Function with flipped arguments.
     */
    const flip = (fn) => {
        return function flipped(...args) {
            return fn.apply(this, [...args].reverse());
        };
    };

    /**
     * Дозволяє виконати side effect у pipeline, але повертає вхідне значення без змін.
     * @param {Function} sideEffect - Функція побічного ефекту.
     * @returns {Function} Tap function.
     */
    const tap = (sideEffect) => {
        return (value) => {
            sideEffect(value);
            return value;
        };
    };

    /**
     * Мемоізація результатів функції.
     * @param {Function} fn - Функція для кешування.
     * @param {Function} keyResolver - Функція створення ключа.
     * @returns {Function} Memoized function.
     */
    const memoize = (fn, keyResolver = (...args) => JSON.stringify(args)) => {
        const cache = new Map();
        let hits = 0;
        let misses = 0;

        const memoized = function memoizedFunction(...args) {
            const key = keyResolver(...args);

            if (cache.has(key)) {
                hits += 1;
                return cache.get(key);
            }

            misses += 1;
            const result = fn.apply(this, args);
            cache.set(key, result);

            return result;
        };

        memoized.getStats = () => ({
            hits,
            misses,
            size: cache.size
        });

        memoized.clear = () => {
            cache.clear();
            hits = 0;
            misses = 0;
        };

        return memoized;
    };

    return {
        __: placeholder,
        curry,
        compose,
        pipe,
        partial,
        flip,
        tap,
        memoize
    };
})();

const demoTitle = document.getElementById("demoTitle");
const resultBox = document.getElementById("resultBox");

const runCurryBtn = document.getElementById("runCurryBtn");
const runComposePipeBtn = document.getElementById("runComposePipeBtn");
const runPartialBtn = document.getElementById("runPartialBtn");
const runFlipBtn = document.getElementById("runFlipBtn");
const runTapBtn = document.getElementById("runTapBtn");
const runThisBtn = document.getElementById("runThisBtn");
const runMemoBtn = document.getElementById("runMemoBtn");
const runBenchmarkBtn = document.getElementById("runBenchmarkBtn");
const clearOutputBtn = document.getElementById("clearOutputBtn");

const orders = [
    { id: 1, customer: "Анна", amount: 1200, status: "paid" },
    { id: 2, customer: "Олег", amount: 450, status: "pending" },
    { id: 3, customer: "Марія", amount: 2300, status: "paid" },
    { id: 4, customer: "Іван", amount: 700, status: "cancelled" },
    { id: 5, customer: "Софія", amount: 3100, status: "paid" }
];

const setResult = (title, html) => {
    demoTitle.textContent = title;
    resultBox.innerHTML = html;
};

const renderCard = (title, text, code = "") => {
    return `
        <div class="output-card">
            <h3>${title}</h3>
            <p>${text}</p>
            ${code ? `<span class="code-line">${code}</span>` : ""}
        </div>
    `;
};

const renderPills = (items) => {
    return `
        <div class="result-list">
            ${items.map((item) => `<span class="result-pill">${item}</span>`).join("")}
        </div>
    `;
};

runCurryBtn.addEventListener("click", () => {
    const calculateTotal = (taxRate, discount, price) => {
        return Math.round(price * (1 + taxRate) * (1 - discount));
    };

    const curriedTotal = FunctionalToolkit.curry(calculateTotal);

    const result = curriedTotal(0.2)(0.1)(1000);

    setResult(
        "Curry — універсальний каррінг",
        [
            renderCard(
                "Що зроблено",
                "Функцію з трьома аргументами перетворено на послідовність викликів по одному аргументу.",
                "curriedTotal(0.2)(0.1)(1000)"
            ),
            renderCard(
                "Результат",
                `Ціна 1000 з податком 20% і знижкою 10% = ${result}`,
                `Результат: ${result}`
            )
        ].join("")
    );
});

runComposePipeBtn.addEventListener("click", () => {
    const addVat = (value) => value * 1.2;
    const addDelivery = (value) => value + 80;
    const round = (value) => Math.round(value);

    const pipeResult = FunctionalToolkit.pipe(addVat, addDelivery, round)(1200);
    const composeResult = FunctionalToolkit.compose(round, addDelivery, addVat)(1200);

    setResult(
        "Compose / Pipe — композиція функцій",
        [
            renderCard(
                "Pipe",
                "pipe виконує функції зліва направо.",
                "pipe(addVat, addDelivery, round)(1200)"
            ),
            renderCard(
                "Compose",
                "compose виконує функції справа наліво.",
                "compose(round, addDelivery, addVat)(1200)"
            ),
            renderCard(
                "Результат",
                `Pipe result: ${pipeResult}; Compose result: ${composeResult}`,
                `Обидва результати однакові: ${pipeResult}`
            ),
            `
            <div class="pipeline">
                <span>1200</span>
                <span>+ VAT</span>
                <span>+ Delivery</span>
                <span>Round</span>
                <span>${pipeResult}</span>
            </div>
            `
        ].join("")
    );
});

runPartialBtn.addEventListener("click", () => {
    const formatMessage = (prefix, name, status) => {
        return `${prefix}: ${name} — ${status}`;
    };

    const createOrderMessage = FunctionalToolkit.partial(
        formatMessage,
        "Замовлення",
        FunctionalToolkit.__,
        "опрацьовано"
    );

    const result = createOrderMessage("ORD-1024");

    setResult(
        "Partial — часткове застосування",
        [
            renderCard(
                "Що зроблено",
                "Частину аргументів задано заздалегідь, а один аргумент залишено через placeholder.",
                'partial(formatMessage, "Замовлення", __, "опрацьовано")'
            ),
            renderCard(
                "Результат",
                result,
                `createOrderMessage("ORD-1024")`
            )
        ].join("")
    );
});

runFlipBtn.addEventListener("click", () => {
    const divide = (a, b) => a / b;
    const flippedDivide = FunctionalToolkit.flip(divide);

    const normalResult = divide(10, 2);
    const flippedResult = flippedDivide(2, 10);

    setResult(
        "Flip — зміна порядку аргументів",
        [
            renderCard(
                "Звичайний виклик",
                `divide(10, 2) = ${normalResult}`,
                "divide(10, 2)"
            ),
            renderCard(
                "Flip-виклик",
                `flippedDivide(2, 10) фактично виконує divide(10, 2) = ${flippedResult}`,
                "flip(divide)(2, 10)"
            )
        ].join("")
    );
});

runTapBtn.addEventListener("click", () => {
    const trace = [];

    const processOrders = FunctionalToolkit.pipe(
        FunctionalToolkit.tap((value) => trace.push(`Початково: ${value.length} замовлень`)),
        (items) => items.filter((item) => item.status === "paid"),
        FunctionalToolkit.tap((value) => trace.push(`Після filter: ${value.length} оплачених`)),
        (items) => items.map((item) => `${item.customer}: ${item.amount} грн`),
        FunctionalToolkit.tap((value) => trace.push(`Після map: ${value.length} рядків`))
    );

    const result = processOrders(orders);

    setResult(
        "Tap — side effects у pipeline",
        [
            renderCard(
                "Що зроблено",
                "tap дозволяє виконати логування всередині pipeline, але не змінює дані.",
                "pipe(tap(log), filter(...), tap(log), map(...))"
            ),
            renderCard("Trace", trace.join(" | ")),
            renderCard("Результат", "Список оплачених замовлень:"),
            renderPills(result)
        ].join("")
    );
});

runThisBtn.addEventListener("click", () => {
    const shopCalculator = {
        rate: 1.2,
        calculate(price, quantity) {
            return Math.round(price * quantity * this.rate);
        }
    };

    const curriedCalculate = FunctionalToolkit.curry(shopCalculator.calculate);
    const result = curriedCalculate.call(shopCalculator, 500)(3);

    setResult(
        "Правильна робота з this",
        [
            renderCard(
                "Що перевіряється",
                "curry зберігає context this першого виклику.",
                "curriedCalculate.call(shopCalculator, 500)(3)"
            ),
            renderCard(
                "Результат",
                `500 × 3 × rate 1.2 = ${result}`,
                `Результат: ${result}`
            )
        ].join("")
    );
});

runMemoBtn.addEventListener("click", () => {
    let calls = 0;

    const calculateBonus = FunctionalToolkit.memoize((amount) => {
        calls += 1;
        return amount > 1000 ? amount * 0.1 : amount * 0.05;
    });

    const first = calculateBonus(2000);
    const second = calculateBonus(2000);
    const third = calculateBonus(500);
    const fourth = calculateBonus(500);

    const stats = calculateBonus.getStats();

    setResult(
        "Memoize — кешування результатів",
        [
            renderCard(
                "Що зроблено",
                "Однакові виклики не обчислюються повторно, а беруться з кешу.",
                "memoize(fn)"
            ),
            renderCard(
                "Результати",
                `2000 → ${first}, повторно 2000 → ${second}; 500 → ${third}, повторно 500 → ${fourth}`
            ),
            renderCard(
                "Статистика",
                `Реальних обчислень: ${calls}; cache hits: ${stats.hits}; misses: ${stats.misses}; cache size: ${stats.size}`
            )
        ].join("")
    );
});

const measure = (name, callback) => {
    const start = performance.now();
    const value = callback();
    const end = performance.now();

    return {
        name,
        time: Number((end - start).toFixed(3)),
        value
    };
};

runBenchmarkBtn.addEventListener("click", () => {
    const slowFib = (number) => {
        if (number <= 1) {
            return number;
        }

        return slowFib(number - 1) + slowFib(number - 2);
    };

    let memoFib;

    memoFib = FunctionalToolkit.memoize((number) => {
        if (number <= 1) {
            return number;
        }

        return memoFib(number - 1) + memoFib(number - 2);
    });

    const n = 34;

    const withoutMemo = measure("Fibonacci без memoize", () => slowFib(n));
    const withMemo = measure("Fibonacci з memoize", () => memoFib(n));
    const memoStats = memoFib.getStats();

    setResult(
        "Benchmark — оптимізація через memoize",
        `
        ${renderCard(
            "Benchmark",
            `Порівняння fibonacci(${n}) без мемоізації та з мемоізацією.`,
            "memoize(fibonacci)"
        )}

        <table class="benchmark-table">
            <thead>
                <tr>
                    <th>Операція</th>
                    <th>Час, ms</th>
                    <th>Результат</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${withoutMemo.name}</td>
                    <td>${withoutMemo.time}</td>
                    <td>${withoutMemo.value}</td>
                </tr>
                <tr>
                    <td>${withMemo.name}</td>
                    <td>${withMemo.time}</td>
                    <td>${withMemo.value}</td>
                </tr>
            </tbody>
        </table>

        ${renderCard(
            "Статистика memoize",
            `Hits: ${memoStats.hits}; Misses: ${memoStats.misses}; Cache size: ${memoStats.size}`
        )}
        `
    );
});

clearOutputBtn.addEventListener("click", () => {
    demoTitle.textContent = "Функціональна лабораторія";
    resultBox.innerHTML = `
        <div class="empty-state">
            <strong>Готово до демонстрації</strong>
            <span>Тут з’явиться результат виконання curry, pipe, compose, partial, flip, tap та memoize.</span>
        </div>
    `;
});

window.AppModules = {
    FunctionalToolkit
};