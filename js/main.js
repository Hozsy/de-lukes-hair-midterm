
// GET LOGIN AND REGISTER ELEMENTS

const loginContainer = document.getElementById("loginContainer");
const registerContainer = document.getElementById("registerContainer");

const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");

const registerLink = document.getElementById("registerLink");
const loginLink = document.getElementById("loginLink");


// SWITCH TO REGISTRATION FORM

function displayRegister() {
    if (!loginContainer || !registerContainer) return;

    loginContainer.style.display = "none";
    registerContainer.style.display = "block";

    showRegister.classList.add("active");
    showLogin.classList.remove("active");
}


// SWITCH TO LOGIN FORM

function displayLogin() {
    if (!loginContainer || !registerContainer) return;

    loginContainer.style.display = "block";
    registerContainer.style.display = "none";

    showLogin.classList.add("active");
    showRegister.classList.remove("active");
}


// TAB BUTTONS

if (showRegister) {
    showRegister.addEventListener("click", displayRegister);
}

if (showLogin) {
    showLogin.addEventListener("click", displayLogin);
}


// LINKS BELOW THE FORMS

if (registerLink) {
    registerLink.addEventListener("click", function(event) {
        event.preventDefault();
        displayRegister();
    });
}

if (loginLink) {
    loginLink.addEventListener("click", function(event) {
        event.preventDefault();
        displayLogin();
    });
}


// REGISTRATION FORM

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match. Please try again.");
            return;
        }

        const account = {
            name: name,
            email: email,
            password: password
        };

        localStorage.setItem("customerAccount", JSON.stringify(account));

        alert("Account created successfully!");

        registerForm.reset();
        displayLogin();

        document.getElementById("loginEmail").value = email;
    });
}


// LOGIN FORM

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const savedAccount = JSON.parse(
            localStorage.getItem("customerAccount")
        );

        if (!savedAccount) {
            alert("No registered account found. Please create an account first.");
            return;
        }

        if (
            email === savedAccount.email &&
            password === savedAccount.password
        ) {
        localStorage.setItem("loggedInCustomer", JSON.stringify(savedAccount));

        alert("Login successful! Welcome, " + savedAccount.name + ".");

        window.location.href = "my-appointments.html";
        } else {
            alert("Invalid email or password. Please try again.");
        }
    });
}


// MY APPOINTMENTS PAGE

const welcomeMessage = document.getElementById("welcomeMessage");
const logoutButton = document.getElementById("logoutButton");

if (welcomeMessage) {
    const savedAccount = JSON.parse(
        localStorage.getItem("customerAccount")
    );

    if (savedAccount) {
        welcomeMessage.textContent = "Welcome, " + savedAccount.name + "!";
    } else {
        welcomeMessage.textContent = "Welcome!";
    }
}

// LOGOUT

if (logoutButton) {
    logoutButton.addEventListener("click", function(event) {
        event.preventDefault();

        localStorage.removeItem("loggedInCustomer");

        window.location.href = "login.html";
    });
}


// BOOKING FORM FUNCTIONALITY

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    const loggedInCustomer = JSON.parse(
        localStorage.getItem("loggedInCustomer")
    );

    // Require customer login
    if (!loggedInCustomer) {
        alert("Please log in before booking an appointment.");
        window.location.href = "login.html";
    } else {

        // Automatically fill in customer information
        document.getElementById("customerName").value = loggedInCustomer.name;
        document.getElementById("customerEmail").value = loggedInCustomer.email;

        // Prevent editing account information
        document.getElementById("customerName").readOnly = true;
        document.getElementById("customerEmail").readOnly = true;

        // Prevent selecting past dates
        const dateInput = document.getElementById("appointmentDate");
        const today = new Date();
        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localDate;


        // AUTOMATICALLY UPDATE AVAILABLE TIME SLOTS

        const stylistSelect = document.getElementById("stylist");
        const timeSelect = document.getElementById("appointmentTime");

        function updateAvailableTimes() {

            const selectedStylist = stylistSelect.value;
            const selectedDate = dateInput.value;

            const appointments = JSON.parse(
                localStorage.getItem("appointments") || "[]"
            );

            Array.from(timeSelect.options).forEach(option => {

                if (!option.value) return;

                const isTaken = appointments.some(appointment =>
                    appointment.stylist === selectedStylist &&
                    appointment.date === selectedDate &&
                    appointment.time === option.value &&
                    ["Pending", "Confirmed"].includes(appointment.status)
                );

                option.disabled = isTaken;
            });

            if (timeSelect.selectedOptions[0]?.disabled) {
                timeSelect.value = "";
            }
        }

        // Update when stylist or date changes
        stylistSelect.addEventListener("change", updateAvailableTimes);
        dateInput.addEventListener("change", updateAvailableTimes);


        // Submit booking
        bookingForm.addEventListener("submit", function(event) {
            event.preventDefault();

            // GET FORM VALUES
            const service = document.getElementById("service").value;
            const stylist = document.getElementById("stylist").value;
            const date = dateInput.value;
            const time = document.getElementById("appointmentTime").value;
            const notes = document.getElementById("notes").value;

            // GET EXISTING APPOINTMENTS
            const appointments = JSON.parse(
                localStorage.getItem("appointments") || "[]"
            );

            // CHECK APPOINTMENT AVAILABILITY
            const isSlotTaken = appointments.some(appointment =>
                appointment.stylist === stylist &&
                appointment.date === date &&
                appointment.time === time &&
                ["Pending", "Confirmed"].includes(appointment.status)
            );

            if (isSlotTaken) {
                alert("Sorry, this time slot is already reserved. Please choose another time.");
                return;
            }

            const services = JSON.parse(
            localStorage.getItem("salonServices") || "[]"
            );

            const selectedServiceData = services.find(
            item => item.name === service
            );

            // CREATE NEW APPOINTMENT
            const appointment = {
                id: Date.now(),
                customerName: loggedInCustomer.name,
                customerEmail: loggedInCustomer.email,
                service: service,
                stylist: stylist,
                price: selectedServiceData.price,
                duration: selectedServiceData.duration,
                date: date,
                time: time,
                notes: notes,
                status: "Pending"
            };

            // SAVE APPOINTMENT
            appointments.push(appointment);

            localStorage.setItem(
                "appointments",
                JSON.stringify(appointments)
            );

            alert("Your booking request has been submitted!");

            bookingForm.reset();

            window.location.href = "my-appointments.html";
        });

    }
}


// DISPLAY CUSTOMER APPOINTMENTS

const appointmentsList = document.getElementById("appointmentsList");

if (appointmentsList) {

    function displayAppointments() {

        const loggedInCustomer = JSON.parse(
            localStorage.getItem("loggedInCustomer")
        );

        const allAppointments = JSON.parse(
            localStorage.getItem("appointments") || "[]"
        );

        if (!loggedInCustomer) {
            appointmentsList.innerHTML = `
                <p>Please log in to view your appointments.</p>
            `;
            return;
        }

        const customerAppointments = allAppointments.filter(
            appointment =>
                appointment.customerEmail === loggedInCustomer.email
        );

        if (customerAppointments.length === 0) {
            appointmentsList.innerHTML = `
                <div class="empty-appointments">
                    <h3>No Appointments Yet</h3>
                    <p>You haven't made any reservations yet.</p>
                    <a href="book.html" class="primary-button">
                        Book Now
                    </a>
                </div>
            `;
            return;
        }

        appointmentsList.innerHTML = customerAppointments.map(appointment => {

            const formattedDate = new Date(
                appointment.date + "T00:00:00"
            ).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric"
            });

            return `
                <div class="appointment-card">

                    <div class="appointment-card-header">
                        <h3>${escapeAppointmentText(appointment.service)}</h3>
                        <span class="appointment-status status-${appointment.status.toLowerCase()}">
                            ${escapeAppointmentText(appointment.status)}
                        </span>
                    </div>

                    <div class="appointment-details">
                        <p><strong>Stylist:</strong> ${escapeAppointmentText(appointment.stylist)}</p>
                        <p><strong>Date:</strong> ${formattedDate}</p>
                        <p><strong>Time:</strong> ${escapeAppointmentText(appointment.time)}</p>

                    ${appointment.price !== undefined ? `
                        <p><strong>Estimated Price:</strong> ₱${Number(appointment.price).toLocaleString("en-PH")}</p>
                        ` : ""}

                    ${appointment.duration ? `
                        <p><strong>Estimated Duration:</strong> ${escapeAppointmentText(String(appointment.duration))}</p>
                        ` : ""}
                    </div>

                    ${appointment.notes ? `
                        <p class="appointment-notes">
                            <strong>Notes:</strong> ${escapeAppointmentText(appointment.notes)}
                        </p>
                    ` : ""}

                    ${["Pending", "Confirmed"].includes(appointment.status) ? `
                        <button class="cancel-appointment-button"
                            data-id="${appointment.id}">
                            Cancel Appointment
                        </button>
                    ` : ""}

                </div>
            `;

        }).join("");
    }

    // Escape customer-provided text before displaying it
    function escapeAppointmentText(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    // Cancel appointment
    appointmentsList.addEventListener("click", function(event) {

        const cancelButton = event.target.closest(
            ".cancel-appointment-button"
        );

        if (!cancelButton) return;

        const appointmentId = Number(cancelButton.dataset.id);

        const confirmCancel = confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmCancel) return;

        const appointments = JSON.parse(
            localStorage.getItem("appointments") || "[]"
        );

        const updatedAppointments = appointments.map(appointment => {

            if (appointment.id === appointmentId) {
                return {
                    ...appointment,
                    status: "Cancelled"
                };
            }

            return appointment;
        });

        localStorage.setItem(
            "appointments",
            JSON.stringify(updatedAppointments)
        );

        alert("Appointment cancelled successfully!");

        displayAppointments();
    });

    displayAppointments();
}


/* =========================
   ADMIN DASHBOARD COUNTS
========================= */

const totalAppointments = document.getElementById("totalAppointments");

if (totalAppointments) {

    const appointments = JSON.parse(
        localStorage.getItem("appointments") || "[]"
    );

    const pendingCount = appointments.filter(
        appointment => appointment.status === "Pending"
    ).length;

    const confirmedCount = appointments.filter(
        appointment => appointment.status === "Confirmed"
    ).length;

    const cancelledCount = appointments.filter(
        appointment => appointment.status === "Cancelled"
    ).length;

    totalAppointments.textContent = appointments.length;

    document.getElementById("pendingAppointments").textContent = pendingCount;

    document.getElementById("confirmedAppointments").textContent = confirmedCount;

    document.getElementById("cancelledAppointments").textContent = cancelledCount;
}


/* =========================
   ADMIN APPOINTMENT MANAGEMENT
========================= */

// Shared text escaping function for appointment pages

function escapeAppointmentText(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

const adminAppointmentsList = document.getElementById("adminAppointmentsList");

const appointmentFilter = document.getElementById("appointmentFilter");
const appointmentSearch = document.getElementById("appointmentSearch");

if (adminAppointmentsList) {

    function displayAdminAppointments() {

        const appointments = JSON.parse(
            localStorage.getItem("appointments") || "[]"
        );

        const selectedFilter = appointmentFilter.value;
        const searchTerm = appointmentSearch.value.trim().toLowerCase();
        const selectedSort = document.getElementById("appointmentSort").value;

        const filteredAppointments = appointments.filter(appointment => {

            const matchesStatus =
                selectedFilter === "All" ||
                appointment.status === selectedFilter;

            const matchesSearch =
                appointment.customerName.toLowerCase().includes(searchTerm);

            return matchesStatus && matchesSearch;
        });

        // SORT APPOINTMENTS
        if (selectedSort === "newest") {
            filteredAppointments.sort((a, b) => b.id - a.id);
        } else if (selectedSort === "oldest") {
            filteredAppointments.sort((a, b) => a.id - b.id);
        } else if (selectedSort === "date") {
            filteredAppointments.sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );
        }

        if (filteredAppointments.length === 0) {
            adminAppointmentsList.innerHTML = `
                <div class="empty-appointments">
                    <h3>No Appointments Found</h3>
                    <p>No bookings match your search or selected filter.</p>
                </div>
            `;
            return;
        }

        adminAppointmentsList.innerHTML = filteredAppointments.map(appointment => {

            const formattedDate = new Date(
                appointment.date + "T00:00:00"
            ).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric"
            });

            return `
                <div class="appointment-card">

                    <div class="appointment-card-header">
                        <h3>${escapeAppointmentText(appointment.service)}</h3>

                        <span class="appointment-status status-${appointment.status.toLowerCase()}">
                            ${escapeAppointmentText(appointment.status)}
                        </span>
                    </div>

                    <div class="appointment-details">
                        <p><strong>Customer:</strong> ${escapeAppointmentText(appointment.customerName)}</p>
                        <p><strong>Email:</strong> ${escapeAppointmentText(appointment.customerEmail)}</p>
                        <p><strong>Stylist:</strong> ${escapeAppointmentText(appointment.stylist)}</p>
                        <p><strong>Date:</strong> ${formattedDate}</p>
                        <p><strong>Time:</strong> ${escapeAppointmentText(appointment.time)}</p>

                        ${appointment.price !== undefined ? `
                            <p><strong>Estimated Price:</strong> ₱${Number(appointment.price).toLocaleString("en-PH")}</p>
                        ` : ""}

                        ${appointment.duration ? `
                            <p><strong>Estimated Duration:</strong> ${escapeAppointmentText(String(appointment.duration))}</p>
                        ` : ""}
                    </div>

                    ${appointment.notes ? `
                        <p class="appointment-notes">
                            <strong>Notes:</strong> ${escapeAppointmentText(appointment.notes)}
                        </p>
                    ` : ""}

                    ${appointment.status === "Pending" ? `
                        <div class="admin-appointment-actions">
                            <button class="confirm-appointment-button"
                                data-id="${appointment.id}">
                                Confirm
                            </button>

                            <button class="reject-appointment-button"
                                data-id="${appointment.id}">
                                Reject
                            </button>
                        </div>
                    ` : ""}

                </div>
            `;

        }).join("");
    }

    // Filter appointments by status
    appointmentFilter.addEventListener("change", displayAdminAppointments);

    // Search appointments by customer name
    appointmentSearch.addEventListener("input", displayAdminAppointments);

    document.getElementById("appointmentSort").addEventListener(
        "change",
        displayAdminAppointments
    );
    // Sort appointments
    appointmentSort.addEventListener("change", displayAdminAppointments);

    // Confirm or reject appointments
    adminAppointmentsList.addEventListener("click", function(event) {

        const confirmButton = event.target.closest(".confirm-appointment-button");
        const rejectButton = event.target.closest(".reject-appointment-button");

        if (!confirmButton && !rejectButton) return;

        const appointmentId = Number(
            (confirmButton || rejectButton).dataset.id
        );

        const newStatus = confirmButton ? "Confirmed" : "Rejected";

        const action = newStatus.toLowerCase();

        if (!confirm(`Are you sure you want to ${action} this appointment?`)) {
            return;
        }

        const appointments = JSON.parse(
            localStorage.getItem("appointments") || "[]"
        );

        const updatedAppointments = appointments.map(appointment => {

            if (appointment.id === appointmentId &&
                appointment.status === "Pending") {

                return {
                    ...appointment,
                    status: newStatus
                };
            }

            return appointment;
        });

        localStorage.setItem("appointments", JSON.stringify(updatedAppointments));

        alert(`Appointment ${action}ed successfully!`);

        displayAdminAppointments();
    });

    displayAdminAppointments();
}



// =========================
// ADMIN SERVICE MANAGEMENT
// =========================

const adminServicesList = document.getElementById("adminServicesList");
const adminServiceForm = document.getElementById("adminServiceForm");

if (adminServicesList && adminServiceForm) {

    const serviceId = document.getElementById("serviceId");
    const serviceName = document.getElementById("serviceName");
    const servicePrice = document.getElementById("servicePrice");
    const serviceDuration = document.getElementById("serviceDuration");
    const serviceDescription = document.getElementById("serviceDescription");

    const serviceFormTitle = document.getElementById("serviceFormTitle");
    const serviceSubmitButton = document.getElementById("serviceSubmitButton");
    const cancelServiceEdit = document.getElementById("cancelServiceEdit");

    const defaultServices = [
        {
            id: 1,
            name: "Haircut",
            price: 250,
            duration: 45,
            description: "A professional haircut based on your preferred style.",
            active: true
        },
        {
            id: 2,
            name: "Hair Coloring",
            price: 1200,
            duration: 120,
            description: "Refresh your look with a new hair color.",
            active: true
        },
        {
            id: 3,
            name: "Hair Treatment",
            price: 800,
            duration: 90,
            description: "A nourishing treatment for healthier-looking hair.",
            active: true
        },
        {
            id: 4,
            name: "Hair Styling",
            price: 500,
            duration: 60,
            description: "Professional styling for your preferred look.",
            active: true
        },
        {
            id: 5,
            name: "Hair Perm",
            price: 1500,
            duration: 150,
            description: "Create curls or waves with a professional perm.",
            active: true
        },
        {
            id: 6,
            name: "Hair Spa",
            price: 700,
            duration: 60,
            description: "A relaxing hair and scalp care session.",
            active: true
        }
    ];

    if (!localStorage.getItem("salonServices")) {
        localStorage.setItem("salonServices", JSON.stringify(defaultServices));
    }

    function getServices() {
        return JSON.parse(localStorage.getItem("salonServices") || "[]");
    }

    function displayServices() {

        const services = getServices();

        if (services.length === 0) {
            adminServicesList.innerHTML = "<p>No services available.</p>";
            return;
        }

        adminServicesList.innerHTML = services.map(service => `
            <div class="managed-service-card">

                <div class="managed-service-info">
                    <h4>${escapeAppointmentText(service.name)}</h4>

                    <p>₱${Number(service.price).toLocaleString("en-PH")}</p>

                    <p>${Number(service.duration)} minutes</p>

                    <p>${escapeAppointmentText(service.description || "")}</p>

                    <span class="service-availability ${service.active ? "service-active" : "service-inactive"}">
                        ${service.active ? "Active" : "Inactive"}
                    </span>
                </div>

                <div class="managed-service-actions">
                    <button type="button" class="edit-service-button"
                        data-id="${service.id}">
                        Edit
                    </button>

                    <button type="button" class="toggle-service-button"
                        data-id="${service.id}">
                        ${service.active ? "Deactivate" : "Activate"}
                    </button>
                </div>

            </div>
        `).join("");
    }

    // ADD OR UPDATE SERVICE

    adminServiceForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const services = getServices();

        const updatedService = {
            id: serviceId.value ? Number(serviceId.value) : Date.now(),
            name: serviceName.value.trim(),
            price: Number(servicePrice.value),
            duration: Number(serviceDuration.value),
            description: serviceDescription.value.trim(),
            active: true
        };

        if (!updatedService.name || updatedService.price <= 0 ||
            updatedService.duration <= 0) {
            alert("Please enter valid service information.");
            return;
        }

        if (serviceId.value) {

            const index = services.findIndex(
                service => service.id === Number(serviceId.value)
            );

            if (index !== -1) {
                updatedService.active = services[index].active;
                services[index] = updatedService;
            }

            alert("Service updated successfully!");

        } else {

            services.push(updatedService);
            alert("New service added successfully!");
        }

        localStorage.setItem("salonServices", JSON.stringify(services));

        adminServiceForm.reset();
        resetServiceForm();
        displayServices();
    });

    // EDIT SERVICE

    adminServicesList.addEventListener("click", function(event) {

        const editButton = event.target.closest(".edit-service-button");
        const toggleButton = event.target.closest(".toggle-service-button");

        const services = getServices();

        if (editButton) {

            const service = services.find(
                item => item.id === Number(editButton.dataset.id)
            );

            if (!service) return;

            serviceId.value = service.id;
            serviceName.value = service.name;
            servicePrice.value = service.price;
            serviceDuration.value = service.duration;
            serviceDescription.value = service.description;

            serviceFormTitle.textContent = "Edit Service";
            serviceSubmitButton.textContent = "Save Changes";
            cancelServiceEdit.style.display = "block";

            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        // ACTIVATE OR DEACTIVATE SERVICE

        if (toggleButton) {

            const service = services.find(
                item => item.id === Number(toggleButton.dataset.id)
            );

            if (!service) return;

            service.active = !service.active;

            localStorage.setItem("salonServices", JSON.stringify(services));

            displayServices();
        }
    });

    // CANCEL EDITING

    function resetServiceForm() {
        serviceId.value = "";
        serviceFormTitle.textContent = "Add New Service";
        serviceSubmitButton.textContent = "Add Service";
        cancelServiceEdit.style.display = "none";
    }

    cancelServiceEdit.addEventListener("click", function() {
        adminServiceForm.reset();
        resetServiceForm();
    });

    displayServices();    

}

/* =========================
   ADMIN STYLIST MANAGEMENT
========================= */

const adminStylistsList = document.getElementById("adminStylistsList");
const adminStylistForm = document.getElementById("adminStylistForm");

if (adminStylistsList && adminStylistForm) {

    const stylistId = document.getElementById("stylistId");
    const stylistName = document.getElementById("stylistName");
    const stylistSpecialty = document.getElementById("stylistSpecialty");
    const stylistDescription = document.getElementById("stylistDescription");

    const stylistFormTitle = document.getElementById("stylistFormTitle");
    const stylistSubmitButton = document.getElementById("stylistSubmitButton");
    const cancelStylistEdit = document.getElementById("cancelStylistEdit");

    const defaultStylists = [
        {
            id: 1,
            name: "Alex Morgan",
            specialty: "Senior Hair Stylist",
            description: "Experienced in modern haircuts and styling.",
            active: true
        },
        {
            id: 2,
            name: "Jamie Rivera",
            specialty: "Hair Color Specialist",
            description: "Specializes in hair coloring and color treatments.",
            active: true
        },
        {
            id: 3,
            name: "Sam Bennett",
            specialty: "Hair Treatment Specialist",
            description: "Focused on hair care and treatment services.",
            active: true
        }
    ];

    if (!localStorage.getItem("salonStylists")) {
        localStorage.setItem("salonStylists", JSON.stringify(defaultStylists));
    }

    function getStylists() {
        return JSON.parse(localStorage.getItem("salonStylists") || "[]");
    }

    function displayStylists() {

        const stylists = getStylists();

        if (stylists.length === 0) {
            adminStylistsList.innerHTML = "<p>No stylists available.</p>";
            return;
        }

        adminStylistsList.innerHTML = stylists.map(stylist => `
            <div class="managed-service-card">

                <div class="managed-service-info">
                    <h4>${escapeAppointmentText(stylist.name)}</h4>

                    <p>${escapeAppointmentText(stylist.specialty)}</p>

                    <p>${escapeAppointmentText(stylist.description || "")}</p>

                    <span class="service-availability ${stylist.active ? "service-active" : "service-inactive"}">
                        ${stylist.active ? "Active" : "Inactive"}
                    </span>
                </div>

                <div class="managed-service-actions">
                    <button type="button" class="edit-stylist-button"
                        data-id="${stylist.id}">
                        Edit
                    </button>

                    <button type="button" class="toggle-stylist-button"
                        data-id="${stylist.id}">
                        ${stylist.active ? "Deactivate" : "Activate"}
                    </button>
                </div>

            </div>
        `).join("");
    }

    // ADD OR UPDATE STYLIST

    adminStylistForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const stylists = getStylists();

        const updatedStylist = {
            id: stylistId.value ? Number(stylistId.value) : Date.now(),
            name: stylistName.value.trim(),
            specialty: stylistSpecialty.value.trim(),
            description: stylistDescription.value.trim(),
            active: true
        };

        if (!updatedStylist.name || !updatedStylist.specialty) {
            alert("Please complete the required fields.");
            return;
        }

        if (stylistId.value) {

            const index = stylists.findIndex(
                stylist => stylist.id === Number(stylistId.value)
            );

            if (index !== -1) {
                updatedStylist.active = stylists[index].active;
                stylists[index] = updatedStylist;
            }

            alert("Stylist updated successfully!");

        } else {

            stylists.push(updatedStylist);
            alert("New stylist added successfully!");
        }

        localStorage.setItem("salonStylists", JSON.stringify(stylists));

        adminStylistForm.reset();
        resetStylistForm();
        displayStylists();
    });

    // EDIT OR ACTIVATE/DEACTIVATE STYLIST

    adminStylistsList.addEventListener("click", function(event) {

        const editButton = event.target.closest(".edit-stylist-button");
        const toggleButton = event.target.closest(".toggle-stylist-button");

        const stylists = getStylists();

        if (editButton) {

            const stylist = stylists.find(
                item => item.id === Number(editButton.dataset.id)
            );

            if (!stylist) return;

            stylistId.value = stylist.id;
            stylistName.value = stylist.name;
            stylistSpecialty.value = stylist.specialty;
            stylistDescription.value = stylist.description;

            stylistFormTitle.textContent = "Edit Stylist";
            stylistSubmitButton.textContent = "Save Changes";
            cancelStylistEdit.style.display = "block";

            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (toggleButton) {

            const stylist = stylists.find(
                item => item.id === Number(toggleButton.dataset.id)
            );

            if (!stylist) return;

            stylist.active = !stylist.active;

            localStorage.setItem("salonStylists", JSON.stringify(stylists));

            displayStylists();
        }
    });

    // CANCEL EDITING

    function resetStylistForm() {
        stylistId.value = "";
        stylistFormTitle.textContent = "Add New Stylist";
        stylistSubmitButton.textContent = "Add Stylist";
        cancelStylistEdit.style.display = "none";
    }

    cancelStylistEdit.addEventListener("click", function() {
        adminStylistForm.reset();
        resetStylistForm();
    });

    displayStylists();
}

// LOAD ACTIVE SERVICES IN BOOKING FORM

const bookingServiceSelect = document.getElementById("service");

if (bookingServiceSelect) {
    const services = JSON.parse(localStorage.getItem("salonServices")) || [];

    // Remove existing service options first
    bookingServiceSelect.innerHTML =
        '<option value="">Select a service</option>';

    services
        .filter(service => service.active)
        .forEach(service => {
            const option = document.createElement("option");

            option.value = service.name;
            option.textContent = service.name;

            bookingServiceSelect.appendChild(option);
        });
}

// LOAD ACTIVE STYLISTS IN BOOKING FORM

const bookingStylistSelect = document.getElementById("stylist");

if (bookingStylistSelect) {
    const stylists = JSON.parse(localStorage.getItem("salonStylists")) || [];

    bookingStylistSelect.innerHTML =
        '<option value="">Select a stylist</option>';

    stylists
        .filter(stylist => stylist.active)
        .forEach(stylist => {
            const option = document.createElement("option");

            option.value = stylist.name;
            option.textContent = stylist.name;

            bookingStylistSelect.appendChild(option);
        });
}

// BOOKING SUMMARY

const bookingSummary = document.getElementById("bookingSummary");
const serviceSelect = document.getElementById("service");

if (bookingSummary && serviceSelect) {

    function updateBookingSummary() {
        const selectedService = serviceSelect.value;

        const services = JSON.parse(localStorage.getItem("salonServices")) || [];

        const service = services.find(item => item.name === selectedService);

        if (!service) {
            bookingSummary.innerHTML = `
                <h3>Booking Summary</h3>
                <p>Select a service to view its details.</p>
            `;
            return;
        }

        bookingSummary.innerHTML = `
            <h3>Booking Summary</h3>
            <p><strong>Service:</strong> ${escapeAppointmentText(service.name)}</p>
            <p><strong>Price:</strong> ₱${Number(service.price).toLocaleString("en-PH")}</p>
            <p><strong>Estimated Duration:</strong> ${escapeAppointmentText(String(service.duration))}</p>
        `;
    }

    serviceSelect.addEventListener("change", updateBookingSummary);

    updateBookingSummary();
}

// ADMIN DASHBOARD - RECENT APPOINTMENTS

const recentAppointmentsList = document.getElementById("recentAppointmentsList");

if (recentAppointmentsList) {

    const appointments = JSON.parse(
        localStorage.getItem("appointments") || "[]"
    );

    const recentAppointments = appointments
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    if (recentAppointments.length === 0) {
        recentAppointmentsList.innerHTML = `
            <p>No appointments yet.</p>
        `;
    } else {
        recentAppointmentsList.innerHTML = recentAppointments.map(appointment => `
            <div class="recent-appointment-item">
                <div>
                    <h3>${escapeAppointmentText(appointment.customerName)}</h3>
                    <p>${escapeAppointmentText(appointment.service)}</p>
                    <p>${escapeAppointmentText(appointment.date)} at
                    ${escapeAppointmentText(appointment.time)}</p>
                </div>

                <span class="appointment-status status-${appointment.status.toLowerCase()}">
                    ${escapeAppointmentText(appointment.status)}
                </span>
            </div>
        `).join("");
    }
}


// ================================
// ADMIN LOGIN
// ================================

const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {

    adminLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;

        const message = document.getElementById("adminLoginMessage");

        // DEMO ADMIN ACCOUNT
        const adminEmail = "admin@delukeshair.com";
        const adminPassword = "admin123";

        if (email === adminEmail && password === adminPassword) {

            sessionStorage.setItem("loggedInAdmin", "true");

            window.location.href = "../admin/dashboard.html";

        } else {

            message.textContent = "Invalid admin email or password.";
            message.style.color = "red";

        }
    });

}


// ================================
// ADMIN PAGE ACCESS CHECK
// ================================

const adminPages = [
    "dashboard.html",
    "appointments.html",
    "services.html",
    "stylists.html"
];

const currentPage = window.location.pathname.split("/").pop();

if (adminPages.includes(currentPage)) {

    const loggedInAdmin = sessionStorage.getItem("loggedInAdmin");

    if (loggedInAdmin !== "true") {
        window.location.href = "admin-login.html";
    }

}


// ================================
// ADMIN LOGOUT
// ================================

const adminLogoutLink = document.getElementById("adminLogoutLink");

if (adminLogoutLink) {

    adminLogoutLink.addEventListener("click", function(event) {
        event.preventDefault();

        sessionStorage.removeItem("loggedInAdmin");

        window.location.href = "../admin/admin-login.html";
    });

}

