class StopwatchTimer {
  constructor() {
    this.mode = "stopwatch";
    this.isRunning = false;
    this.isPaused = false;
    this.startTime = 0;
    this.elapsedTime = 0;
    this.timerDuration = 0;
    this.timerRemaining = 0;
    this.intervalId = null;
    this.lapCounter = 1;
    this.lapTimes = [];

    this.initializeElements();
    this.attachEventListeners();
    this.updateDisplay();
  }

  initializeElements() {
    this.timeDisplay = document.getElementById("timeDisplay");
    this.startBtn = document.getElementById("startBtn");
    this.pauseBtn = document.getElementById("pauseBtn");
    this.stopBtn = document.getElementById("stopBtn");
    this.resetBtn = document.getElementById("resetBtn");
    this.lapBtn = document.getElementById("lapBtn");
    this.lapTimes = document.getElementById("lapTimes");
    this.timerInputs = document.getElementById("timerInputs");
    this.hoursInput = document.getElementById("hoursInput");
    this.minutesInput = document.getElementById("minutesInput");
    this.secondsInput = document.getElementById("secondsInput");
    this.notification = document.getElementById("notification");
    this.progressRing = document.getElementById("progressRing");
    this.progressCircle = document.getElementById("progressCircle");
  }

  attachEventListeners() {
    // Mode selector
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.switchMode(btn.dataset.mode));
    });

    // Control buttons
    this.startBtn.addEventListener("click", () => this.start());
    this.pauseBtn.addEventListener("click", () => this.pause());
    this.stopBtn.addEventListener("click", () => this.stop());
    this.resetBtn.addEventListener("click", () => this.reset());
    this.lapBtn.addEventListener("click", () => this.lap());

    // Timer inputs
    [this.hoursInput, this.minutesInput, this.secondsInput].forEach((input) => {
      input.addEventListener("input", () => this.validateInput(input));
      input.addEventListener("blur", () => this.formatInput(input));
    });
  }

  switchMode(newMode) {
    if (this.isRunning) {
      this.stop();
    }

    this.mode = newMode;
    this.reset();

    // Update active mode button
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === newMode);
    });

    // Show/hide relevant elements
    if (newMode === "timer") {
      this.timerInputs.classList.add("active");
      this.progressRing.style.display = "block";
      this.lapBtn.style.display = "none";
    } else {
      this.timerInputs.classList.remove("active");
      this.progressRing.style.display = "none";
      this.lapBtn.style.display = "inline-block";
    }

    this.updateDisplay();
  }

  validateInput(input) {
    const value = parseInt(input.value);
    const max = input.id === "hoursInput" ? 23 : 59;

    if (value > max) {
      input.value = max;
    } else if (value < 0 || isNaN(value)) {
      input.value = "";
    }
  }

  formatInput(input) {
    if (input.value !== "") {
      input.value = input.value.padStart(2, "0");
    }
  }

  start() {
    if (this.mode === "timer" && !this.isPaused) {
      const hours = parseInt(this.hoursInput.value) || 0;
      const minutes = parseInt(this.minutesInput.value) || 0;
      const seconds = parseInt(this.secondsInput.value) || 0;

      this.timerDuration = (hours * 3600 + minutes * 60 + seconds) * 1000;
      this.timerRemaining = this.timerDuration;

      if (this.timerDuration === 0) {
        this.showNotification("Please set a time!");
        return;
      }
    }

    this.isRunning = true;
    this.isPaused = false;
    this.startTime = Date.now() - this.elapsedTime;

    if (this.mode === "timer" && !this.isPaused) {
      this.startTime = Date.now();
    }

    this.intervalId = setInterval(() => this.updateTime(), 10);
    this.updateButtons();
    this.updateDisplayState();
  }

  pause() {
    this.isRunning = false;
    this.isPaused = true;
    clearInterval(this.intervalId);
    this.updateButtons();
    this.updateDisplayState();
  }

  stop() {
    this.isRunning = false;
    this.isPaused = false;
    clearInterval(this.intervalId);

    if (this.mode === "stopwatch") {
      this.elapsedTime = 0;
    } else {
      this.timerRemaining = this.timerDuration;
    }

    this.updateButtons();
    this.updateDisplay();
    this.updateDisplayState();
  }

  reset() {
    this.stop();
    this.elapsedTime = 0;
    this.timerRemaining = 0;
    this.timerDuration = 0;
    this.lapCounter = 1;
    this.lapTimes = [];
    this.lapTimes.innerHTML = "";

    if (this.mode === "timer") {
      this.hoursInput.value = "";
      this.minutesInput.value = "";
      this.secondsInput.value = "";
    }

    this.updateDisplay();
    this.updateDisplayState();
  }

  lap() {
    if (this.isRunning && this.mode === "stopwatch") {
      const lapTime = this.elapsedTime;
      const lapElement = document.createElement("div");
      lapElement.className = "lap-item";
      lapElement.innerHTML = `
                <span>Lap ${this.lapCounter}</span>
                <span>${this.formatTime(lapTime, true)}</span>
            `;
      this.lapTimes.insertBefore(lapElement, this.lapTimes.firstChild);
      this.lapCounter++;
    }
  }

  updateTime() {
    if (this.mode === "stopwatch") {
      this.elapsedTime = Date.now() - this.startTime;
    } else {
      const elapsed = Date.now() - this.startTime;
      this.timerRemaining = Math.max(0, this.timerDuration - elapsed);

      if (this.timerRemaining === 0) {
        this.timerFinished();
        return;
      }

      this.updateProgress();
    }

    this.updateDisplay();
  }

  updateProgress() {
    if (this.mode === "timer" && this.timerDuration > 0) {
      const progress =
        (this.timerDuration - this.timerRemaining) / this.timerDuration;
      const circumference = window.innerWidth <= 768 ? 722.6 : 879.6;
      const offset = circumference - progress * circumference;
      this.progressCircle.style.strokeDashoffset = offset;
    }
  }

  timerFinished() {
    this.stop();
    this.showNotification("Timer Finished! 🎉");
    this.timeDisplay.classList.add("finished");

    // Play notification sound (if supported)
    try {
      const audio = new Audio(
        "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBj2Wq+WbOQwOPZjR7d2OOAkVWqr7x7xZGg=="
      );
      audio.play().catch(() => {});
    } catch (e) {}
  }

  updateDisplay() {
    let displayTime;

    if (this.mode === "stopwatch") {
      displayTime = this.elapsedTime;
    } else {
      displayTime = this.timerRemaining;
    }

    this.timeDisplay.innerHTML = this.formatTime(displayTime, true);
  }

  updateDisplayState() {
    this.timeDisplay.classList.remove("running", "paused", "finished");

    if (this.isRunning) {
      this.timeDisplay.classList.add("running");
    } else if (this.isPaused) {
      this.timeDisplay.classList.add("paused");
    }
  }

  formatTime(milliseconds, includeMs = false) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const ms = Math.floor((milliseconds % 1000) / 10);

    const timeStr = `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

    if (includeMs) {
      return `${timeStr}<span class="milliseconds">.${ms
        .toString()
        .padStart(2, "0")}</span>`;
    }

    return timeStr;
  }

  updateButtons() {
    if (this.isRunning) {
      this.startBtn.style.display = "none";
      this.pauseBtn.style.display = "inline-block";
      this.stopBtn.style.display = "inline-block";
      this.lapBtn.style.display =
        this.mode === "stopwatch" ? "inline-block" : "none";
    } else {
      this.startBtn.style.display = "inline-block";
      this.pauseBtn.style.display = "none";
      this.stopBtn.style.display = "none";
      this.lapBtn.style.display = "none";
    }

    this.startBtn.querySelector("span").textContent = this.isPaused
      ? "Resume"
      : "Start";
  }

  showNotification(message) {
    this.notification.textContent = message;
    this.notification.classList.add("show");

    setTimeout(() => {
      this.notification.classList.remove("show");
    }, 3000);
  }
}

// Initialize the application
const app = new StopwatchTimer();

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;

  switch (e.code) {
    case "Space":
      e.preventDefault();
      if (app.isRunning) {
        app.pause();
      } else {
        app.start();
      }
      break;
    case "KeyR":
      e.preventDefault();
      app.reset();
      break;
    case "KeyL":
      if (app.mode === "stopwatch" && app.isRunning) {
        e.preventDefault();
        app.lap();
      }
      break;
    case "KeyS":
      e.preventDefault();
      app.stop();
      break;
  }
});

// Add some visual feedback for button presses
document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("mousedown", function () {
    this.style.transform = "translateY(0) scale(0.95)";
  });

  btn.addEventListener("mouseup", function () {
    this.style.transform = "";
  });

  btn.addEventListener("mouseleave", function () {
    this.style.transform = "";
  });
});

// Add ripple effect to buttons
document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("click", function (e) {
    const ripple = document.createElement("span");
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.4);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;

    this.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 600);
  });
});

// Add CSS for ripple animation
const style = document.createElement("style");
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
