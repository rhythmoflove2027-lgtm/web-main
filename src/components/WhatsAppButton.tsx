import { EVENT } from "@/lib/event";

// Floating "chat on WhatsApp" button, shown on every page.
const number = EVENT.phones[0].replace(/\D/g, "");
const message = `Hi! I'd like to know more about ${EVENT.name} on 13 Feb 2027.`;
const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

export default function WhatsAppButton() {
  return (
    <a className="wa-btn" href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
      <span className="wa-tip">Chat with us</span>
      <svg viewBox="0 0 32 32" aria-hidden>
        <path
          fill="currentColor"
          d="M16.04 3C9.4 3 4 8.33 4 14.9c0 2.3.67 4.53 1.93 6.45L4 29l7.9-2.05a12.2 12.2 0 0 0 4.14.72C22.68 27.67 28 22.34 28 15.77 28 9.2 22.68 3 16.04 3Zm0 22.47c-1.3 0-2.58-.24-3.78-.7l-.54-.2-4.69 1.22 1.25-4.52-.35-.55a10.3 10.3 0 0 1-1.62-5.53c0-5.65 4.4-10.06 9.73-10.06 5.35 0 9.73 4.98 9.73 10.64 0 5.66-4.38 9.7-9.73 9.7Zm5.34-7.27c-.29-.15-1.73-.85-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.23-.45-2.34-1.44-.86-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.58-.9-2.17-.24-.57-.48-.49-.66-.5h-.56c-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.43s1.05 2.82 1.2 3.01c.15.2 2.06 3.15 5 4.42.7.3 1.24.48 1.67.62.7.22 1.34.19 1.84.12.56-.08 1.73-.71 1.97-1.39.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.56-.34Z"
        />
      </svg>
    </a>
  );
}
