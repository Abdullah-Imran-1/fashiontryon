// OPEN FILE PICKERS
document.getElementById("modelBox").addEventListener("click", function () {
    document.getElementById("modelInput").click();
});

document.getElementById("productBox").addEventListener("click", function () {
    document.getElementById("productInput").click();
});

// SHOW FILE NAMES
document.getElementById("modelInput").addEventListener("change", function () {
    if (this.files.length > 0) {
        document.getElementById("modelFileName").textContent = this.files[0].name;
    }
});

document.getElementById("productInput").addEventListener("change", function () {
    if (this.files.length > 0) {
        document.getElementById("productFileName").textContent = this.files[0].name;
    }
});

// TRY ON SIMULATION
document.getElementById("tryOnBtn").addEventListener("click", function () {
    const result = document.getElementById("resultContainer");
    result.innerHTML = "<p>Processing try-on...</p>";

    setTimeout(() => {
        result.innerHTML =
            "<img src='https://via.placeholder.com/300' alt='Result'>";
        document.getElementById("adminOptions").style.display = "block";
    }, 1500);
});