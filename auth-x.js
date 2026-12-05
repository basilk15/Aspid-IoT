const siteHeader = document.querySelector("[data-header]");
const navShell = document.querySelector(".nav-shell");
const navTraceSvg = navShell?.querySelector(".nav-shell-trace svg");
const navTracePath = navShell?.querySelector(".nav-shell-trace-path");
const navToggle = document.querySelector("[data-nav-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const mobileLinks = document.querySelectorAll("[data-mobile-link]");
const dropdown = document.querySelector("[data-dropdown]");
const dropdownToggle = document.querySelector("[data-dropdown-toggle]");
const dropdownPanel = document.querySelector("[data-dropdown-panel]");
const productLinks = document.querySelectorAll("[data-product-link]");
const mobileProducts = document.querySelector(".mobile-products");
const mobileProductsToggle = document.querySelector("[data-mobile-products-toggle]");
const productFamilyToggles = document.querySelectorAll("[data-product-family-toggle]");
const reveals = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let dropdownCloseTimer = null;

const cancelDropdownClose = () => {
  if (dropdownCloseTimer !== null) {
    window.clearTimeout(dropdownCloseTimer);
    dropdownCloseTimer = null;
  }
};

const scheduleDropdownClose = () => {
  cancelDropdownClose();
  dropdownCloseTimer = window.setTimeout(() => {
    dropdownCloseTimer = null;
    setDropdownState(false);
  }, 550);
};

const getNavTracePath = (width, height) => {
  const navStyle = window.getComputedStyle(navShell);
  const pixels = (value) => Number.parseFloat(value) || 0;
  const insetLeft = pixels(navStyle.borderLeftWidth) / 2;
  const insetRight = pixels(navStyle.borderRightWidth) / 2;
  const insetTop = pixels(navStyle.borderTopWidth) / 2;
  const insetBottom = pixels(navStyle.borderBottomWidth) / 2;
  const x = insetLeft;
  const y = insetTop;
  const right = Math.max(x, width - insetRight);
  const bottom = Math.max(y, height - insetBottom);
  const w = Math.max(0, right - x);
  const h = Math.max(0, bottom - y);
  const cornerRadius = pixels(navStyle.borderTopLeftRadius);
  const radius = Math.max(0, Math.min(cornerRadius - Math.max(insetLeft, insetTop), w / 2, h / 2));
  const centerX = x + w / 2;

  return [
    `M ${centerX} ${bottom}`,
    `H ${x + radius}`,
    `A ${radius} ${radius} 0 0 1 ${x} ${bottom - radius}`,
    `V ${y + radius}`,
    `A ${radius} ${radius} 0 0 1 ${x + radius} ${y}`,
    `H ${right - radius}`,
    `A ${radius} ${radius} 0 0 1 ${right} ${y + radius}`,
    `V ${bottom - radius}`,
    `A ${radius} ${radius} 0 0 1 ${right - radius} ${bottom}`,
    `H ${centerX}`,
  ].join(" ");
};

const updateNavTrace = () => {
  if (!navShell || !navTraceSvg || !navTracePath) {
    return;
  }

  const bounds = navTraceSvg.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  if (width <= 0 || height <= 0) {
    return;
  }

  navTraceSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  navTracePath.setAttribute("d", getNavTracePath(width, height));
};

const setHeaderScrolledState = () => {
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 16);
};

const isMobileViewport = () => window.innerWidth <= 768;

const setMobileMenuState = (isOpen) => {
  if (!siteHeader || !navToggle || !mobileMenu) {
    return;
  }

  siteHeader.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("menu-open", isOpen && isMobileViewport());
};

const setProductFamilyState = (family, isExpanded) => {
  if (!family) {
    return;
  }

  const toggle = family.querySelector("[data-product-family-toggle]");
  const panel = family.querySelector(".product-menu-family-panel");
  family.classList.toggle("is-expanded", isExpanded);
  toggle?.setAttribute("aria-expanded", String(isExpanded));
  panel?.setAttribute("aria-hidden", String(!isExpanded));
};

const collapseProductFamilies = (container) => {
  container?.querySelectorAll("[data-product-family]").forEach((family) => {
    setProductFamilyState(family, false);
  });
};

const setDropdownState = (isOpen) => {
  if (!dropdown || !dropdownToggle || !dropdownPanel) {
    return;
  }

  cancelDropdownClose();
  if (!isOpen) {
    collapseProductFamilies(dropdownPanel);
  }
  dropdown.classList.toggle("is-open", isOpen);
  dropdownToggle.setAttribute("aria-expanded", String(isOpen));
  dropdownPanel.setAttribute("aria-hidden", String(!isOpen));
};

const setMobileProductsState = (isOpen) => {
  if (!mobileProducts || !mobileProductsToggle) {
    return;
  }

  mobileProducts.classList.toggle("is-open", isOpen);
  mobileProductsToggle.setAttribute("aria-expanded", String(isOpen));
  if (!isOpen) {
    collapseProductFamilies(mobileProducts);
  }
};

updateNavTrace();
setHeaderScrolledState();
setMobileMenuState(false);
setDropdownState(false);
setMobileProductsState(false);
document.body.classList.add("is-loaded");

if (navShell && typeof ResizeObserver !== "undefined") {
  const navTraceObserver = new ResizeObserver(updateNavTrace);
  navTraceObserver.observe(navShell);
} else {
  window.addEventListener("resize", updateNavTrace);
}

let headerScrollFrame = null;
window.addEventListener("scroll", () => {
  if (headerScrollFrame !== null) return;
  headerScrollFrame = window.requestAnimationFrame(() => {
    setHeaderScrolledState();
    headerScrollFrame = null;
  });
}, { passive: true });

const syncPageVisibility = () => {
  document.documentElement.classList.toggle("page-hidden", document.hidden);
};
document.addEventListener("visibilitychange", syncPageVisibility);
syncPageVisibility();

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const delay = Number(entry.target.dataset.delay || 0);
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  reveals.forEach((element) => revealObserver.observe(element));
} else {
  reveals.forEach((element) => element.classList.add("is-visible"));
}

dropdownToggle?.addEventListener("click", () => {
  if (!isMobileViewport()) {
    setDropdownState(!dropdown?.classList.contains("is-open"));
  }
});

dropdown?.addEventListener("mouseenter", () => {
  if (!isMobileViewport()) {
    cancelDropdownClose();
    setDropdownState(true);
  }
});

dropdown?.addEventListener("mouseleave", (event) => {
  if (!isMobileViewport() && !dropdown.contains(event.relatedTarget)) {
    scheduleDropdownClose();
  }
});

dropdownPanel?.addEventListener("mouseenter", cancelDropdownClose);

dropdownPanel?.addEventListener("mouseleave", (event) => {
  if (!isMobileViewport() && !dropdown.contains(event.relatedTarget)) {
    scheduleDropdownClose();
  }
});

dropdown?.addEventListener("focusin", () => {
  if (!isMobileViewport()) {
    cancelDropdownClose();
    setDropdownState(true);
  }
});

dropdown?.addEventListener("focusout", (event) => {
  if (!isMobileViewport() && !dropdown.contains(event.relatedTarget)) {
    scheduleDropdownClose();
  }
});

productFamilyToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const family = toggle.closest("[data-product-family]");
    const familyList = toggle.closest("[data-product-family-list]");
    const isExpanded = family?.classList.contains("is-expanded");

    familyList?.querySelectorAll("[data-product-family]").forEach((item) => {
      setProductFamilyState(item, false);
    });
    setProductFamilyState(family, !isExpanded);
  });
});

navToggle?.addEventListener("click", () => {
  setMobileMenuState(!siteHeader?.classList.contains("is-open"));
});

mobileProductsToggle?.addEventListener("click", () => {
  setMobileProductsState(!mobileProducts?.classList.contains("is-open"));
});

mobileLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setMobileMenuState(false);
    setMobileProductsState(false);
  });
});

productLinks.forEach((link) => {
  link.addEventListener("click", () => setDropdownState(false));
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Node)) {
    return;
  }

  if (dropdown && !dropdown.contains(target)) {
    setDropdownState(false);
  }

  if (siteHeader && !siteHeader.contains(target) && isMobileViewport()) {
    setMobileMenuState(false);
    setMobileProductsState(false);
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const focusInProducts = dropdownPanel?.contains(document.activeElement);
    const focusInMobileMenu = mobileMenu?.contains(document.activeElement);
    setDropdownState(false);
    setMobileMenuState(false);
    setMobileProductsState(false);

    if (focusInProducts) {
      dropdownToggle?.focus();
    } else if (focusInMobileMenu) {
      navToggle?.focus();
    }
  }
});

window.addEventListener("resize", () => {
  setDropdownState(false);
  if (!isMobileViewport()) {
    setMobileMenuState(false);
    setMobileProductsState(false);
  }
});
