const navLinks = document.querySelectorAll(".nav-link");
const pageSections = document.querySelectorAll(".page-section");

let events = JSON.parse(localStorage.getItem("planoraEvents")) || [];
let expenses = JSON.parse(localStorage.getItem("planoraExpenses")) || [];
let tasks = JSON.parse(localStorage.getItem("planoraTasks")) || [];
let guests = JSON.parse(localStorage.getItem("planoraGuests")) || [];
let vendors = JSON.parse(localStorage.getItem("planoraVendors")) || [];
let scheduleItems = JSON.parse(localStorage.getItem("planoraSchedule")) || [];

function saveData() {
    localStorage.setItem("planoraEvents", JSON.stringify(events));
    localStorage.setItem("planoraExpenses", JSON.stringify(expenses));
    localStorage.setItem("planoraTasks", JSON.stringify(tasks));
    localStorage.setItem("planoraGuests", JSON.stringify(guests));
    localStorage.setItem("planoraVendors", JSON.stringify(vendors));
    localStorage.setItem("planoraSchedule", JSON.stringify(scheduleItems));
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function eventName(id) {
    const selectedEvent = events.find(function (item) {
        return item.id === id;
    });

    return selectedEvent ? selectedEvent.name : "Deleted event";
}

function emptyRow(columns, message) {
    return '<tr><td colspan="' + columns + '" class="empty-message">' + message + "</td></tr>";
}

navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        pageSections.forEach(function (section) {
            section.classList.remove("active-section");
        });

        link.classList.add("active");
        document.getElementById(link.dataset.section).classList.add("active-section");
    });
});

function updateEventDropdowns() {
    const selects = [
        document.getElementById("expense-event"),
        document.getElementById("task-event"),
        document.getElementById("guest-event"),
        document.getElementById("vendor-event"),
        document.getElementById("schedule-event")
    ];

    selects.forEach(function (select) {
        select.innerHTML = '<option value="">Select an event</option>';

        events.forEach(function (item) {
            select.innerHTML += '<option value="' + item.id + '">' + item.name + "</option>";
        });
    });
}

function updateDashboard() {
    const today = new Date().toISOString().split("T")[0];

    const upcoming = events.filter(function (item) {
        return item.date >= today &&
            item.status !== "Completed" &&
            item.status !== "Cancelled";
    });

    const completed = events.filter(function (item) {
        return item.status === "Completed";
    });

    const pending = tasks.filter(function (item) {
        return item.status !== "Completed";
    });

    document.getElementById("total-events").textContent = events.length;
    document.getElementById("upcoming-events").textContent = upcoming.length;
    document.getElementById("completed-events").textContent = completed.length;
    document.getElementById("pending-tasks").textContent = pending.length;

    const dashboardEvents = document.getElementById("dashboard-events");
    dashboardEvents.innerHTML = "";

    if (upcoming.length === 0) {
        dashboardEvents.innerHTML = emptyRow(4, "No upcoming events.");
    } else {
        upcoming.forEach(function (item) {
            dashboardEvents.innerHTML +=
                "<tr><td>" + item.name + "</td><td>" + formatDate(item.date) +
                "</td><td>" + item.location + "</td><td>" + item.status + "</td></tr>";
        });
    }

    const dashboardTasks = document.getElementById("dashboard-tasks");
    dashboardTasks.innerHTML = "";

    if (pending.length === 0) {
        dashboardTasks.innerHTML = '<li class="empty-message">No pending tasks.</li>';
    } else {
        pending.forEach(function (item) {
            dashboardTasks.innerHTML +=
                "<li>" + item.name + " — " + item.person + " (" + item.status + ")</li>";
        });
    }
}

/* Events */

const eventForm = document.getElementById("event-form");
const eventTable = document.getElementById("event-table");

eventForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const item = {
        id: document.getElementById("event-id").value || Date.now().toString(),
        name: document.getElementById("event-name").value.trim(),
        category: document.getElementById("event-category").value,
        date: document.getElementById("event-date").value,
        location: document.getElementById("event-location").value.trim(),
        attendees: document.getElementById("event-attendees").value,
        budget: document.getElementById("event-budget").value,
        status: document.getElementById("event-status").value,
        description: document.getElementById("event-description").value.trim()
    };

    const index = events.findIndex(function (savedItem) {
        return savedItem.id === item.id;
    });

    if (index === -1) {
        events.push(item);
    } else {
        events[index] = item;
    }

    saveData();
    eventForm.reset();
    document.getElementById("event-id").value = "";

    showEvents();
    updateEventDropdowns();
    updateDashboard();
    updateBudget();
});

function showEvents() {
    const search = document.getElementById("event-search").value.toLowerCase();
    const category = document.getElementById("category-filter").value;
    const status = document.getElementById("status-filter").value;

    const list = events.filter(function (item) {
        return item.name.toLowerCase().includes(search) &&
            (category === "" || item.category === category) &&
            (status === "" || item.status === status);
    });

    eventTable.innerHTML = list.length === 0 ? emptyRow(6, "No events found.") : "";

    list.forEach(function (item) {
        eventTable.innerHTML +=
            "<tr><td>" + item.name + "</td><td>" + item.category +
            "</td><td>" + formatDate(item.date) + "</td><td>" + item.location +
            "</td><td>" + item.status + '</td><td><button class="edit-button" data-id="' +
            item.id + '">Edit</button> <button class="delete-button" data-id="' +
            item.id + '">Delete</button></td></tr>';
    });
}

eventTable.addEventListener("click", function (event) {
    const id = event.target.dataset.id;

    if (event.target.classList.contains("edit-button")) {
        const item = events.find(function (savedItem) {
            return savedItem.id === id;
        });

        document.getElementById("event-id").value = item.id;
        document.getElementById("event-name").value = item.name;
        document.getElementById("event-category").value = item.category;
        document.getElementById("event-date").value = item.date;
        document.getElementById("event-location").value = item.location;
        document.getElementById("event-attendees").value = item.attendees;
        document.getElementById("event-budget").value = item.budget;
        document.getElementById("event-status").value = item.status;
        document.getElementById("event-description").value = item.description;
    }

    if (event.target.classList.contains("delete-button") && confirm("Delete this event?")) {
        events = events.filter(function (item) {
            return item.id !== id;
        });

        saveData();
        showEvents();
        updateEventDropdowns();
        updateDashboard();
        updateBudget();
    }
});

document.getElementById("event-search").addEventListener("input", showEvents);
document.getElementById("category-filter").addEventListener("change", showEvents);
document.getElementById("status-filter").addEventListener("change", showEvents);

/* Budget */

document.getElementById("expense-form").addEventListener("submit", function (event) {
    event.preventDefault();

    expenses.push({
        id: Date.now().toString(),
        name: document.getElementById("expense-name").value.trim(),
        eventId: document.getElementById("expense-event").value,
        estimated: document.getElementById("estimated-amount").value,
        actual: document.getElementById("actual-amount").value
    });

    saveData();
    event.target.reset();
    showExpenses();
    updateBudget();
});

function showExpenses() {
    const table = document.getElementById("expense-table");
    table.innerHTML = expenses.length === 0 ? emptyRow(5, "No expenses added yet.") : "";

    expenses.forEach(function (item) {
        table.innerHTML +=
            "<tr><td>" + item.name + "</td><td>" + eventName(item.eventId) +
            "</td><td>" + money(item.estimated) + "</td><td>" + money(item.actual) +
            '</td><td><button class="delete-button" data-id="' + item.id +
            '">Delete</button></td></tr>';
    });
}

document.getElementById("expense-table").addEventListener("click", function (event) {
    if (event.target.classList.contains("delete-button") && confirm("Delete this expense?")) {
        expenses = expenses.filter(function (item) {
            return item.id !== event.target.dataset.id;
        });

        saveData();
        showExpenses();
        updateBudget();
    }
});

function updateBudget() {
    const estimated = expenses.reduce(function (total, item) {
        return total + Number(item.estimated);
    }, 0);

    const actual = expenses.reduce(function (total, item) {
        return total + Number(item.actual);
    }, 0);

    const budget = events.reduce(function (total, item) {
        return total + Number(item.budget);
    }, 0);

    document.getElementById("estimated-total").textContent = money(estimated);
    document.getElementById("actual-total").textContent = money(actual);
    document.getElementById("remaining-budget").textContent = money(budget - actual);
}

/* Tasks */

document.getElementById("task-form").addEventListener("submit", function (event) {
    event.preventDefault();

    tasks.push({
        id: Date.now().toString(),
        name: document.getElementById("task-name").value.trim(),
        person: document.getElementById("task-person").value.trim(),
        eventId: document.getElementById("task-event").value,
        date: document.getElementById("task-date").value,
        status: document.getElementById("task-status").value
    });

    saveData();
    event.target.reset();
    showTasks();
    updateDashboard();
});

function showTasks() {
    const table = document.getElementById("task-table");
    table.innerHTML = tasks.length === 0 ? emptyRow(6, "No tasks added yet.") : "";

    tasks.forEach(function (item) {
        table.innerHTML +=
            "<tr><td>" + item.name + "</td><td>" + item.person + "</td><td>" +
            eventName(item.eventId) + "</td><td>" + formatDate(item.date) +
            "</td><td>" + item.status + '</td><td><button class="delete-button" data-id="' +
            item.id + '">Delete</button></td></tr>';
    });
}

document.getElementById("task-table").addEventListener("click", function (event) {
    if (event.target.classList.contains("delete-button") && confirm("Delete this task?")) {
        tasks = tasks.filter(function (item) {
            return item.id !== event.target.dataset.id;
        });

        saveData();
        showTasks();
        updateDashboard();
    }
});

/* Guests */

document.getElementById("guest-form").addEventListener("submit", function (event) {
    event.preventDefault();

    guests.push({
        id: Date.now().toString(),
        name: document.getElementById("guest-name").value.trim(),
        contact: document.getElementById("guest-contact").value.trim(),
        eventId: document.getElementById("guest-event").value,
        rsvp: document.getElementById("guest-rsvp").value
    });

    saveData();
    event.target.reset();
    showGuests();
});

function showGuests() {
    const table = document.getElementById("guest-table");
    table.innerHTML = guests.length === 0 ? emptyRow(5, "No guests added yet.") : "";

    guests.forEach(function (item) {
        table.innerHTML +=
            "<tr><td>" + item.name + "</td><td>" + item.contact + "</td><td>" +
            eventName(item.eventId) + "</td><td>" + item.rsvp +
            '</td><td><button class="delete-button" data-id="' + item.id +
            '">Delete</button></td></tr>';
    });
}

document.getElementById("guest-table").addEventListener("click", function (event) {
    if (event.target.classList.contains("delete-button") && confirm("Delete this guest?")) {
        guests = guests.filter(function (item) {
            return item.id !== event.target.dataset.id;
        });

        saveData();
        showGuests();
    }
});

/* Vendors */

document.getElementById("vendor-form").addEventListener("submit", function (event) {
    event.preventDefault();

    vendors.push({
        id: Date.now().toString(),
        name: document.getElementById("vendor-name").value.trim(),
        service: document.getElementById("vendor-service").value,
        contact: document.getElementById("vendor-contact").value.trim(),
        cost: document.getElementById("vendor-cost").value,
        eventId: document.getElementById("vendor-event").value,
        status: document.getElementById("vendor-status").value
    });

    saveData();
    event.target.reset();
    showVendors();
});

function showVendors() {
    const table = document.getElementById("vendor-table");
    table.innerHTML = vendors.length === 0 ? emptyRow(7, "No vendors added yet.") : "";

    vendors.forEach(function (item) {
        table.innerHTML +=
            "<tr><td>" + item.name + "</td><td>" + item.service + "</td><td>" +
            item.contact + "</td><td>" + money(item.cost) + "</td><td>" +
            eventName(item.eventId) + "</td><td>" + item.status +
            '</td><td><button class="delete-button" data-id="' + item.id +
            '">Delete</button></td></tr>';
    });
}

document.getElementById("vendor-table").addEventListener("click", function (event) {
    if (event.target.classList.contains("delete-button") && confirm("Delete this vendor?")) {
        vendors = vendors.filter(function (item) {
            return item.id !== event.target.dataset.id;
        });

        saveData();
        showVendors();
    }
});

/* Schedule */

document.getElementById("schedule-form").addEventListener("submit", function (event) {
    event.preventDefault();

    scheduleItems.push({
        id: Date.now().toString(),
        name: document.getElementById("schedule-name").value.trim(),
        eventId: document.getElementById("schedule-event").value,
        date: document.getElementById("schedule-date").value,
        start: document.getElementById("schedule-start").value,
        end: document.getElementById("schedule-end").value,
        location: document.getElementById("schedule-location").value.trim()
    });

    saveData();
    event.target.reset();
    showSchedule();
});

function showSchedule() {
    const table = document.getElementById("schedule-table");
    const orderedSchedule = scheduleItems.slice().sort(function (first, second) {
        return (first.date + first.start).localeCompare(second.date + second.start);
    });

    table.innerHTML = orderedSchedule.length === 0 ? emptyRow(7, "No schedule items added yet.") : "";

    orderedSchedule.forEach(function (item) {
        table.innerHTML +=
            "<tr><td>" + item.name + "</td><td>" + eventName(item.eventId) +
            "</td><td>" + formatDate(item.date) + "</td><td>" + item.start +
            "</td><td>" + item.end + "</td><td>" + item.location +
            '</td><td><button class="delete-button" data-id="' + item.id +
            '">Delete</button></td></tr>';
    });
}

document.getElementById("schedule-table").addEventListener("click", function (event) {
    if (event.target.classList.contains("delete-button") && confirm("Delete this schedule item?")) {
        scheduleItems = scheduleItems.filter(function (item) {
            return item.id !== event.target.dataset.id;
        });

        saveData();
        showSchedule();
    }
});

showEvents();
showExpenses();
showTasks();
showGuests();
showVendors();
showSchedule();
updateEventDropdowns();
updateDashboard();
updateBudget();