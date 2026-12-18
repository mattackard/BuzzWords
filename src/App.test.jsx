import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import emailjs from "@emailjs/browser";
import App from "./App";
import ContactForm from "./Components/ContactForm";

vi.mock("@emailjs/browser", () => ({
	default: { send: vi.fn() },
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;

beforeEach(() => {
	// jsdom does not implement the Web Animations API used by TypeIt's cursor.
	Object.defineProperty(Element.prototype, "animate", {
		configurable: true,
		value: () => ({ pause() {}, play() {}, cancel() {} }),
	});
	container = document.createElement("div");
	document.body.appendChild(container);
	root = createRoot(container);
});

afterEach(() => {
	act(() => root.unmount());
	container.remove();
	delete Element.prototype.animate;
	vi.restoreAllMocks();
	vi.resetAllMocks();
	vi.unstubAllEnvs();
});

function fillField(field, value) {
	const prototype = field.tagName === "TEXTAREA"
		? HTMLTextAreaElement.prototype
		: HTMLInputElement.prototype;
	Object.getOwnPropertyDescriptor(prototype, "value").set.call(field, value);
	act(() => field.dispatchEvent(new Event("input", { bubbles: true })));
}

function fillContactForm() {
	fillField(container.querySelector("input"), "Hello Buzz");
	fillField(container.querySelector("textarea"), "Tell me about your solutions");
}

async function submitForm() {
	await act(async () => {
		container.querySelector("form").dispatchEvent(
			new Event("submit", { bubbles: true, cancelable: true })
		);
	});
}

describe("updated app", () => {
	it("renders the page with the real styling and animation libraries", () => {
		act(() => root.render(<App />));
		expect(container.textContent).toContain("Engineering solutions");
		expect(container.textContent).toContain("Our Story");
		expect(container.querySelectorAll("img")).toHaveLength(5);
		expect(container.querySelector("video").getAttribute("src")).toBe("./media/traffic.mp4");
		expect(container.querySelector("#type-me .ti-cursor")).not.toBeNull();
	});

	it("scrolls to a section from the navigation", () => {
		act(() => root.render(<App />));
		const section = container.querySelector("#our-story");
		section.scrollIntoView = vi.fn();
		const navItem = [...container.querySelectorAll("li")].find(
			item => item.textContent === "Our Story"
		);
		act(() => navItem.click());
		expect(section.scrollIntoView).toHaveBeenCalledWith({
			behavior: "smooth", block: "center",
		});
	});
});

describe("EmailJS migration", () => {
	beforeEach(() => {
		vi.stubEnv("VITE_EMAILJS_TEMPLATEID", "template_test");
		vi.stubEnv("VITE_EMAILJS_USERID", "public_test");
		act(() => root.render(<ContactForm />));
		fillContactForm();
	});

	it("uses the current SDK options and clears the form after sending", async () => {
		emailjs.send.mockResolvedValue({ status: 200 });
		vi.spyOn(window, "alert").mockImplementation(() => {});
		await submitForm();
		expect(emailjs.send).toHaveBeenCalledWith(
			"default_service",
			"template_test",
			{ subject: "Hello Buzz", messageContent: "Tell me about your solutions" },
			{ publicKey: "public_test" }
		);
		expect(container.querySelector("input").value).toBe("");
		expect(container.querySelector("textarea").value).toBe("");
	});

	it("keeps the message if the send fails", async () => {
		const error = new Error("Email service unavailable");
		emailjs.send.mockRejectedValue(error);
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		await submitForm();
		expect(container.querySelector("input").value).toBe("Hello Buzz");
		expect(container.querySelector("textarea").value).toBe("Tell me about your solutions");
		expect(log).toHaveBeenCalledWith("Failed to send email. Error: ", error);
	});
});
