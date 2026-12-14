//   Elements
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var addContactBtn = document.getElementById("addContactBtn");
var searchInput = document.getElementById("searchInput");

var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalContactsEl = document.getElementById("totalContacts");
var favoritesCountEl = document.getElementById("favoritesCount");
var emergencyCountEl = document.getElementById("emergencyCount");
var contactsCountEl = document.getElementById("contactsCount");
var modalTitle = document.getElementById("addContactModalLabel");

// Global Variables
var contactsList = JSON.parse(localStorage.getItem("contactsHubList")) || [];
var currentIndex = null;
var currentPhotoBase64 = "";

var avatarColors = [
  "bg-primary",
  "bg-danger",
  "bg-success",
  "bg-warning",
  "bg-info",
  "bg-dark",
];

// Initial render on page load
renderAll();

// Handle Photo Upload and Convert to Base64 for LocalStorage
photoInput.addEventListener("change", function () {
  var file = this.files[0];
  if (file) {
    var reader = new FileReader();
    reader.onload = function (e) {
      currentPhotoBase64 = e.target.result;
      photoPreview.innerHTML =
        '<img src="' + currentPhotoBase64 + '" alt="Avatar" />';
    };
    reader.readAsDataURL(file);
  }
});

// Prepare Modal when Clicking "Add Contact" Button
addContactBtn.addEventListener("click", function () {
  resetForm();
  modalTitle.textContent = "Add New Contact";
  saveContactBtn.classList.remove("d-none");
  updateContactBtn.classList.add("d-none");
});

// Form Validation
function validateForm() {
  var nameRegex = /^[a-zA-Z\u0600-\u06FF\s]{3,40}$/;
  var phoneRegex = /^01[0125][0-9]{8}$/;
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var nameVal = fullNameInput.value.trim();
  var phoneVal = phoneNumberInput.value.trim();
  var emailVal = emailAddressInput.value.trim();

  if (!nameRegex.test(nameVal)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Name",
      text: "Please enter a valid name (3 to 40 letters).",
    });
    return false;
  }

  if (!phoneRegex.test(phoneVal)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Phone Number",
      text: "Please enter a valid 11-digit Egyptian phone number (e.g., 01012345678).",
    });
    return false;
  }

  if (emailVal !== "" && !emailRegex.test(emailVal)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Email",
      text: "Please enter a valid email address.",
    });
    return false;
  }

  return true;
}

//  Add New Contact
saveContactBtn.addEventListener("click", function () {
  if (!validateForm()) return;

  var newContact = {
    id: Date.now(),
    name: fullNameInput.value.trim(),
    phone: phoneNumberInput.value.trim(),
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    photo: currentPhotoBase64,
    color: avatarColors[contactsList.length % avatarColors.length],
  };

  contactsList.push(newContact);
  saveToLocalStorage();
  renderAll();
  closeModal();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact has been added successfully.",
    timer: 1800,
    showConfirmButton: false,
  });
});

// Populate Form for Editing a Contact
function editContact(index) {
  currentIndex = index;
  var contact = contactsList[index];

  fullNameInput.value = contact.name;
  phoneNumberInput.value = contact.phone;
  emailAddressInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  notesInput.value = contact.notes;
  isFavoriteInput.checked = contact.isFavorite;
  isEmergencyInput.checked = contact.isEmergency;
  currentPhotoBase64 = contact.photo || "";

  if (currentPhotoBase64) {
    photoPreview.innerHTML =
      '<img src="' + currentPhotoBase64 + '" alt="Avatar" />';
  } else {
    photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  }

  modalTitle.textContent = "Edit Contact";
  saveContactBtn.classList.add("d-none");
  updateContactBtn.classList.remove("d-none");

  var modalInstance = bootstrap.Modal.getOrCreateInstance(
    document.getElementById("addContactModal")
  );
  modalInstance.show();
}

//  Save Updated Contact
updateContactBtn.addEventListener("click", function () {
  if (!validateForm() || currentIndex === null) return;

  contactsList[currentIndex].name = fullNameInput.value.trim();
  contactsList[currentIndex].phone = phoneNumberInput.value.trim();
  contactsList[currentIndex].email = emailAddressInput.value.trim();
  contactsList[currentIndex].address = addressInput.value.trim();
  contactsList[currentIndex].group = groupInput.value;
  contactsList[currentIndex].notes = notesInput.value.trim();
  contactsList[currentIndex].isFavorite = isFavoriteInput.checked;
  contactsList[currentIndex].isEmergency = isEmergencyInput.checked;
  contactsList[currentIndex].photo = currentPhotoBase64;

  saveToLocalStorage();
  renderAll();
  closeModal();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact has been updated successfully.",
    timer: 1800,
    showConfirmButton: false,
  });
});

// Delete Contact with Confirmation Alert
function deleteContact(index) {
  var contactName = contactsList[index].name;

  Swal.fire({
    title: "Delete Contact?",
    text:
      "Are you sure you want to delete " +
      contactName +
      "? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!",
  }).then(function (result) {
    if (result.isConfirmed) {
      contactsList.splice(index, 1);
      saveToLocalStorage();
      renderAll();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

// Toggle Favorite and Emergency Status
function toggleFavorite(index) {
  contactsList[index].isFavorite = !contactsList[index].isFavorite;
  saveToLocalStorage();
  renderAll();
}

function toggleEmergency(index) {
  contactsList[index].isEmergency = !contactsList[index].isEmergency;
  saveToLocalStorage();
  renderAll();
}

// Live Search by Name, Phone, or Email
searchInput.addEventListener("input", function () {
  displayContacts(this.value.trim().toLowerCase());
});

//Extract Initials from Full Name
function getInitials(name) {
  var parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

//  Render Contacts in Main Grid
function displayContacts(searchTerm) {
  if (!searchTerm) {
    searchTerm = "";
  }

  var cardsHTML = "";
  var filteredCount = 0;

  for (var i = 0; i < contactsList.length; i++) {
    var contact = contactsList[i];
    var matchName = contact.name.toLowerCase().includes(searchTerm);
    var matchPhone = contact.phone.toLowerCase().includes(searchTerm);
    var matchEmail = (contact.email || "").toLowerCase().includes(searchTerm);

    if (matchName || matchPhone || matchEmail) {
      filteredCount++;
      var initials = getInitials(contact.name);
      var avatarContent = contact.photo
        ? '<img src="' +
          contact.photo +
          '" alt="' +
          contact.name +
          '" style="border-radius: 12px;" />'
        : initials;

      var favBadgeClass = contact.isFavorite ? "favorite" : "";
      var emgBadgeClass = contact.isEmergency ? "emergency" : "";

      var emailHTML = contact.email
        ? '<div class="contact-detail email"><i class="fas fa-envelope"></i><span>' +
          contact.email +
          "</span></div>"
        : "";

      var addressHTML = contact.address
        ? '<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>' +
          contact.address +
          "</span></div>"
        : "";

      var groupTagHTML = contact.group
        ? '<span class="tag ' +
          contact.group +
          '">' +
          contact.group.charAt(0).toUpperCase() +
          contact.group.slice(1) +
          "</span>"
        : "";

      var emergencyTagHTML = contact.isEmergency
        ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>'
        : "";

      var emailActionHTML = contact.email
        ? '<a href="mailto:' +
          contact.email +
          '" class="contact-action email text-decoration-none" title="Email"><i class="fas fa-envelope"></i></a>'
        : "";

      var favBtnClass = contact.isFavorite ? "active" : "";
      var favIconClass = contact.isFavorite ? "fas" : "far";

      var emgBtnClass = contact.isEmergency ? "active" : "";
      var emgIconClass = contact.isEmergency ? "fas" : "far";

      cardsHTML +=
        '<div class="col-12 col-md-6">' +
          '<div class="contact-card p-3 p-md-4">' +
            '<div class="contact-header">' +
              '<div class="contact-avatar ' +
                contact.color +
                " " +
                favBadgeClass +
                " " +
                emgBadgeClass +
                '">' +
                avatarContent +
              "</div>" +
              '<div class="contact-info">' +
                "<h4>" +
                contact.name +
                "</h4>" +
              "</div>" +
            "</div>" +
            '<div class="contact-details">' +
              '<div class="contact-detail phone">' +
                '<i class="fas fa-phone"></i>' +
                "<span>" +
                contact.phone +
                "</span>" +
              "</div>" +
              emailHTML +
              addressHTML +
            "</div>" +
            '<div class="contact-tags">' +
              groupTagHTML +
              emergencyTagHTML +
            "</div>" +
            '<div class="contact-actions justify-content-between justify-content-sm-start gap-1 gap-sm-3">' +
              '<a href="tel:' +
                contact.phone +
                '" class="contact-action call text-decoration-none" title="Call">' +
                '<i class="fas fa-phone"></i>' +
              "</a>" +
              emailActionHTML +
              '<button onclick="toggleFavorite(' +
                i +
                ')" class="contact-action favorite ' +
                favBtnClass +
                '" title="Favorite">' +
                '<i class="' +
                favIconClass +
                ' fa-star"></i>' +
              "</button>" +
              '<button onclick="toggleEmergency(' +
                i +
                ')" class="contact-action emergency ' +
                emgBtnClass +
                '" title="Emergency">' +
                '<i class="' +
                emgIconClass +
                ' fa-heart"></i>' +
              "</button>" +
              '<button onclick="editContact(' +
                i +
                ')" class="contact-action" title="Edit">' +
                '<i class="fas fa-edit"></i>' +
              "</button>" +
              '<button onclick="deleteContact(' +
                i +
                ')" class="contact-action delete" title="Delete">' +
                '<i class="fas fa-trash"></i>' +
              "</button>" +
            "</div>" +
          "</div>" +
        "</div>";
    }
  }

  if (filteredCount === 0) {
    rowData.innerHTML =
      '<div class="col-12 text-center py-5 text-muted">' +
        '<i class="fas fa-address-book fa-3x mb-3 opacity-25"></i>' +
        "<h5>No contacts found</h5>" +
        '<p class="small">Click "Add Contact" to get started</p>' +
      "</div>";
  } else {
    rowData.innerHTML = cardsHTML;
  }
}

//  Render Sidebar Lists (Favorites & Emergency) and Update Stats
function renderSidebarAndStats() {
  var favHTML = "";
  var emgHTML = "";
  var favCount = 0;
  var emgCount = 0;

  for (var i = 0; i < contactsList.length; i++) {
    var c = contactsList[i];
    var avatar = c.photo
      ? '<img src="' + c.photo + '" alt="' + c.name + '" />'
      : getInitials(c.name);

    if (c.isFavorite) {
      favCount++;
      favHTML +=
        '<div class="sidebar-contact-card">' +
          '<div class="sidebar-contact-avatar ' +
            c.color +
            '">' +
            avatar +
          "</div>" +
          '<div class="sidebar-contact-info">' +
            "<h5>" +
            c.name +
            "</h5>" +
            "<p>" +
            c.phone +
            "</p>" +
          "</div>" +
          '<a href="tel:' +
            c.phone +
            '" class="sidebar-call-btn favorites-call text-decoration-none">' +
            '<i class="fas fa-phone"></i>' +
          "</a>" +
        "</div>";
    }

    if (c.isEmergency) {
      emgCount++;
      emgHTML +=
        '<div class="sidebar-contact-card">' +
          '<div class="sidebar-contact-avatar ' +
            c.color +
            '">' +
            avatar +
          "</div>" +
          '<div class="sidebar-contact-info">' +
            "<h5>" +
            c.name +
            "</h5>" +
            "<p>" +
            c.phone +
            "</p>" +
          "</div>" +
          '<a href="tel:' +
            c.phone +
            '" class="sidebar-call-btn emergency-call text-decoration-none">' +
            '<i class="fas fa-phone"></i>' +
          "</a>" +
        "</div>";
    }
  }

  // Update dashboard counters
  totalContactsEl.textContent = contactsList.length;
  contactsCountEl.textContent = contactsList.length;
  favoritesCountEl.textContent = favCount;
  emergencyCountEl.textContent = emgCount;

  // Render Favorites list
  if (favCount === 0) {
    favoritesList.innerHTML = '<div class="empty-state">No favorites yet</div>';
  } else {
    favoritesList.innerHTML = favHTML;
  }

  // Render Emergency list
  if (emgCount === 0) {
    emergencyList.innerHTML =
      '<div class="empty-state">No emergency contacts</div>';
  } else {
    emergencyList.innerHTML = emgHTML;
  }
}

// Helper Functions
function renderAll() {
  displayContacts(searchInput.value.trim().toLowerCase());
  renderSidebarAndStats();
}

function saveToLocalStorage() {
  localStorage.setItem("contactsHubList", JSON.stringify(contactsList));
}

function resetForm() {
  document.getElementById("contactForm").reset();
  currentIndex = null;
  currentPhotoBase64 = "";
  photoPreview.innerHTML = '<i class="fas fa-user"></i>';
}

function closeModal() {
  var modalEl = document.getElementById("addContactModal");
  var modalInstance = bootstrap.Modal.getInstance(modalEl);
  if (modalInstance) {
    modalInstance.hide();
  }
  resetForm();
}