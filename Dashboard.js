
document.addEventListener("DOMContentLoaded", function () {

    
    const profileForm = document.getElementById("profileForm");
    const profilePhoto = document.getElementById("profilePhoto");
    const profilePreview = document.getElementById("profilePreview");

    const userName = document.getElementById("userName");
    const userAvatar = document.getElementById("userAvatar");

    const resumeFile = document.getElementById("resumeFile");
    const resumeMessage = document.getElementById("resumeMessage");
    const resumeView = document.getElementById("resumeView");
    const resumeDownload = document.getElementById("resumeDownload");
    const removeResume = document.getElementById("removeResume");

    const friendForm = document.getElementById("friendForm");
    const friendEmail = document.getElementById("friendEmail");
    const friendsList = document.getElementById("friendsList");
    const friendMessage = document.getElementById("friendMessage");

    
    function getData(key, fallback) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : fallback;
        } catch (error) {
            console.error("Data reading error:", error);
            return fallback;
        }
    }

    function saveData(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            alert("Storage full or unavailable. Please use a smaller file.");
            return false;
        }
    }

   
    function updateClock() {
        const now = new Date();

        document.getElementById("liveTime").textContent =
            now.toLocaleTimeString("en-US");

        document.getElementById("liveDate").textContent =
            now.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    }

    updateClock();
    setInterval(updateClock, 1000);


    
    const defaultProfile = {
        name: "User",
        email: "",
        city: "",
        about: "",
        skills: "",
        photo: ""
    };

    let profile = getData("portfolioProfile", defaultProfile);

    function displayProfile() {

        document.getElementById("editName").value = profile.name || "";
        document.getElementById("editEmail").value = profile.email || "";
        document.getElementById("editCity").value = profile.city || "";
        document.getElementById("editAbout").value = profile.about || "";
        document.getElementById("editSkills").value = profile.skills || "";

        userName.textContent = profile.name || "User";

        userAvatar.textContent =
            (profile.name || "U").trim().charAt(0).toUpperCase();

        if (profile.photo) {
            profilePreview.src = profile.photo;
        }

        
        if (profile.about) {
            document.getElementById("portfolioAbout").textContent =
                profile.about;
        }

        
        if (profile.skills) {
            const skillContainer =
                document.getElementById("portfolioSkills");

            skillContainer.replaceChildren();

            profile.skills.split(",").forEach(function (skill) {
                const cleanSkill = skill.trim();

                if (cleanSkill) {
                    const span = document.createElement("span");
                    span.textContent = cleanSkill;
                    skillContainer.appendChild(span);
                }
            });
        }
    }

    displayProfile();


    // Profile Photo Preview
    profilePhoto.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            this.value = "";
            return;
        }

        if (file.size > 1024 * 1024) {
            alert("Please select an image smaller than 1 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            profilePreview.src = event.target.result;
            profile.photo = event.target.result;

            if (!saveData("portfolioProfile", profile)) {
                profile.photo = "";
            }
        };

        reader.readAsDataURL(file);
    });


    // Save Profile
    profileForm.addEventListener("submit", function (event) {

        event.preventDefault();

        profile.name =
            document.getElementById("editName").value.trim();

        profile.email =
            document.getElementById("editEmail").value.trim();

        profile.city =
            document.getElementById("editCity").value.trim();

        profile.about =
            document.getElementById("editAbout").value.trim();

        profile.skills =
            document.getElementById("editSkills").value.trim();

        if (saveData("portfolioProfile", profile)) {

            displayProfile();

            document.getElementById("profileMessage").textContent =
                "Profile updated successfully!";

        }
    });


    // Resume Management
    let savedResume = getData("portfolioResume", null);

    function displayResume() {

        if (!savedResume) {
            resumeMessage.textContent = "No resume uploaded yet.";
            resumeView.style.display = "none";
            resumeDownload.style.display = "none";
            return;
        }

        resumeMessage.textContent =
            "Uploaded Resume: " + savedResume.name;

        resumeView.href = savedResume.data;
        resumeDownload.href = savedResume.data;
        resumeDownload.download = savedResume.name;

        resumeView.style.display = "inline-block";
        resumeDownload.style.display = "inline-block";
    }

    displayResume();

    resumeFile.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a PDF, DOC or DOCX file.");
            this.value = "";
            return;
        }

        // Limit resume size to 1.5 MB
        if (file.size > 1.5 * 1024 * 1024) {
            alert("Resume size must be less than 1.5 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            const newResume = {
                name: file.name,
                data: event.target.result
            };

            if (saveData("portfolioResume", newResume)) {
                savedResume = newResume;
                displayResume();

                alert("Resume uploaded successfully!");
            }
        };

        reader.onerror = function () {
            alert("Unable to read the resume.");
        };

        reader.readAsDataURL(file);
    });


    // Remove Resume
    removeResume.addEventListener("click", function () {

        if (!savedResume) {
            alert("No resume available to remove.");
            return;
        }

        const confirmRemove = confirm(
            "Are you sure you want to remove your resume?"
        );

        if (confirmRemove) {

            localStorage.removeItem("portfolioResume");

            savedResume = null;

            resumeFile.value = "";

            displayResume();

            alert("Resume removed successfully!");
        }
    });


    // Friends Management
    let friends = getData("portfolioFriends", []);

    function displayFriends() {

        friendsList.replaceChildren();

        if (friends.length === 0) {
            friendsList.textContent = "No friends added yet.";
            return;
        }

        friends.forEach(function (email, index) {

            const friendItem = document.createElement("div");
            friendItem.className = "friend-item";

            const emailText = document.createElement("span");
            emailText.textContent = "👤 " + email;

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-friend";
            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", function () {

                if (confirm("Remove this friend?")) {

                    friends.splice(index, 1);

                    if (saveData("portfolioFriends", friends)) {
                        displayFriends();
                    }
                }
            });

            friendItem.appendChild(emailText);
            friendItem.appendChild(removeButton);

            friendsList.appendChild(friendItem);
        });
    }

    displayFriends();


    // Add Friend
    friendForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = friendEmail.value.trim().toLowerCase();

        const currentEmail =
            (profile.email || "").trim().toLowerCase();

        if (email === currentEmail && currentEmail !== "") {
            friendMessage.textContent =
                "You cannot add your own email.";
            return;
        }

        if (friends.includes(email)) {
            friendMessage.textContent =
                "This friend is already added.";
            return;
        }

        friends.push(email);

        if (saveData("portfolioFriends", friends)) {

            displayFriends();

            friendForm.reset();

            friendMessage.textContent =
                "Friend added successfully!";
        }
    });


    // Logout
    document.getElementById("logoutBtn").addEventListener("click", function () {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (confirmLogout) {

            sessionStorage.clear();

            alert("Demo logout successful! Connect your login page for actual logout.");
        }
    });


    // Sidebar Active Link
    const navLinks = document.querySelectorAll(".sidebar a");

    navLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            this.classList.add("active");
        });
    });

});
