import {
  createTask,
  // раскомментируйте по мере реализации:
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
} from "./todo";

// ============================================================
// ОБРАЗЕЦ: так тестируется createTask. Повторите приём для остальных.
// ============================================================
describe("createTask", () => {
  test("создаёт активную задачу", () => {
    expect(createTask("Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  test.each([[""], [null], [undefined]])(
    "бросает ошибку на входе %p",
    (bad) => {
      expect(() => createTask(bad)).toThrow("Название задачи обязательно");
    }
  );
});

// ============================================================
// ВАША РАБОТА. Пишите по TDD: сначала красный тест, потом код в todo.js.
// Подсказки — какие техники где применить:
//
// toggleTask      → toEqual + проверка иммутабельности (исходная задача не изменилась)
// addTask         → toEqual на новый массив
// removeTask      → toEqual на массив без удалённой
// findTask        → toBeDefined / toBeUndefined
// countActive     → toBe(число); проверьте пустой и смешанный список
// summarizeTasks  → toMatchSnapshot
// loadTasks       → мок api (jest.fn().mockResolvedValue), await, toHaveBeenCalledTimes;
//                   ошибка сети: mockRejectedValue + rejects.toThrow
// scheduleAutosave→ jest.useFakeTimers(); not.toHaveBeenCalled() до прокрутки;
//                   advanceTimersByTime; toHaveBeenCalledWith; useRealTimers() в afterEach;
//                   отдельно проверьте задержку ПО УМОЛЧАНИЮ (вызов без delay) — иначе
//                   ветка default-параметра останется непокрытой!
// ============================================================


describe("toggleTask", ()=> {
  test("вернуть КОПИЮ задачи с инвертированным done (исходную не менять)", () => {
    const task = {title: "Купить хлеб", done: false}
    const result = toggleTask(task)
    expect(result).toEqual({title:"Купить хлеб", done: true})
    expect(task.done).toBe(false)
  })
  
})

describe("addTask",()=> {
  test("вернуть НОВЫЙ массив с добавленной задачей", ()=> {
    const tasks = [{title:"Хлеб", done: false}]
    const result = addTask(tasks,"Молоко")
    expect(result).toEqual([
      {title:"Хлеб", done: false},
      {title:"Молоко", done: false}
    ])
    expect(tasks).toEqual([{title:"Хлеб", done: false}])
  })
})

describe("removeTask", ()=> {
  test("вернуть НОВЫЙ массив без задачи с этим названием",()=> {
    const tasks = [
      {title:"Хлеб", done: false},
      {title:"Молоко", done: false}
    ]
    const result = removeTask(tasks,"Хлеб")
    expect(result).toEqual([{title:"Молоко", done: false}])
    expect(tasks).toHaveLength(2)
  })
})

describe("findTask", () => {
  test("вернуть задачу с этим названием или undefined", () => {
    const tasks = [
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
    ];
    const result = findTask(tasks, "Хлеб");
    expect(result).toEqual({ title: "Хлеб", done: false });
    expect(findTask(tasks, "Каша")).toBeUndefined();
  });
});

describe("countActive", ()=> {
  test("вернуть число невыполненных задач", ()=> {
    const tasks = [
      {title:"Хлеб", done: false},
      {title:"Молоко", done: true},
      {title:"Каша", done: false}
    ]

    expect(countActive(tasks)).toBe(2)
    expect(countActive([])).toBe(0)
  })
})

describe("summarizeTasks", ()=> {
  test("вернуть объект { total, active, done, titles }", ()=> {
    const tasks = [
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
      { title: "Каша", done: false }
    ]
    expect(summarizeTasks(tasks)).toMatchSnapshot()
  })
})

describe("loadTasks", ()=> {
  test("взять api.fetchTitles() -> массив названий,вернуть массив задач", async ()=> {
    const api = {
      fetchTitles: jest.fn().mockResolvedValue(["Хлеб", "Молоко"])
    }
    const result = await loadTasks(api)
    expect(result).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false }
    ])
    expect(api.fetchTitles).toHaveBeenCalledTimes(1)
  })
  test("Ошибку сети пробросить", async() => {
    const api = {
      fetchTitles: jest.fn().mockRejectedValue(new Error("Ошибка сети"))
    }
    await expect(loadTasks(api)).rejects.toThrow("Ошибка сети")
  })
})

afterEach(() => {
  jest.useRealTimers();
});

describe("scheduleAutosave", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  test("запланировать storage.save(tasks) через delay мс", () => {
    const storage = { save: jest.fn() };
    const tasks = [{ title: "Хлеб", done: false }];

    scheduleAutosave(storage, tasks, 500);

    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(500);

    expect(storage.save).toHaveBeenCalledWith(tasks);
  });

  test("использовать задержку по умолчанию 1000 мс", () => {
    const storage = { save: jest.fn() };
    const tasks = [{ title: "Хлеб", done: false }];

    scheduleAutosave(storage, tasks);

    jest.advanceTimersByTime(999);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
  });
});
