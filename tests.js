const TestModule = (() => {
    const assert = (condition, message) => {
        if (!condition) {
            throw new Error(message);
        }
    };

    const runTest = async (name, callback) => {
        try {
            await callback();

            return {
                name,
                status: "passed"
            };
        } catch (error) {
            return {
                name,
                status: "failed",
                error: error.message
            };
        }
    };

    const runAll = async () => {
        const { FunctionalToolkit } = window.AppModules;
        const results = [];

        results.push(await runTest("curry: послідовний виклик аргументів", () => {
            const addThree = (a, b, c) => a + b + c;
            const curried = FunctionalToolkit.curry(addThree);

            assert(curried(1)(2)(3) === 6, "curry має повернути 6.");
        }));

        results.push(await runTest("curry: підтримка this", () => {
            const object = {
                factor: 2,
                calculate(a, b) {
                    return (a + b) * this.factor;
                }
            };

            const curried = FunctionalToolkit.curry(object.calculate);
            const result = curried.call(object, 3)(4);

            assert(result === 14, "curry має правильно працювати з this.");
        }));

        results.push(await runTest("pipe: виконання зліва направо", () => {
            const result = FunctionalToolkit.pipe(
                (value) => value + 2,
                (value) => value * 3
            )(4);

            assert(result === 18, "pipe має виконувати функції зліва направо.");
        }));

        results.push(await runTest("compose: виконання справа наліво", () => {
            const result = FunctionalToolkit.compose(
                (value) => value * 3,
                (value) => value + 2
            )(4);

            assert(result === 18, "compose має виконувати функції справа наліво.");
        }));

        results.push(await runTest("partial: часткове застосування з placeholder", () => {
            const join = (a, b, c) => `${a}-${b}-${c}`;

            const partialJoin = FunctionalToolkit.partial(
                join,
                "A",
                FunctionalToolkit.__,
                "C"
            );

            assert(partialJoin("B") === "A-B-C", "partial має підставити placeholder.");
        }));

        results.push(await runTest("flip: зміна порядку аргументів", () => {
            const divide = (a, b) => a / b;
            const flipped = FunctionalToolkit.flip(divide);

            assert(flipped(2, 10) === 5, "flip має змінити порядок аргументів.");
        }));

        results.push(await runTest("tap: side effect без зміни значення", () => {
            const trace = [];

            const result = FunctionalToolkit.pipe(
                FunctionalToolkit.tap((value) => trace.push(value)),
                (value) => value * 2
            )(5);

            assert(result === 10, "tap не має змінювати значення.");
            assert(trace[0] === 5, "tap має виконати side effect.");
        }));

        results.push(await runTest("memoize: кешування однакових викликів", () => {
            let calls = 0;

            const double = FunctionalToolkit.memoize((value) => {
                calls += 1;
                return value * 2;
            });

            const first = double(10);
            const second = double(10);
            const stats = double.getStats();

            assert(first === 20 && second === 20, "memoize має повертати правильний результат.");
            assert(calls === 1, "Функція має виконатися лише один раз.");
            assert(stats.hits === 1, "Має бути один cache hit.");
        }));

        return results;
    };

    return {
        runAll
    };
})();

const runTestsBtn = document.getElementById("runTestsBtn");
const testOutput = document.getElementById("testOutput");

runTestsBtn.addEventListener("click", async () => {
    testOutput.textContent = "Виконання тестів...\n";

    const results = await TestModule.runAll();

    const passed = results.filter((result) => result.status === "passed").length;
    const failed = results.filter((result) => result.status === "failed").length;

    testOutput.textContent = [
        "Результат unit тестів:",
        `Успішно: ${passed}`,
        `Помилки: ${failed}`,
        "",
        ...results.map((result) => {
            if (result.status === "passed") {
                return `✅ ${result.name}`;
            }

            return `❌ ${result.name}: ${result.error}`;
        })
    ].join("\n");
});