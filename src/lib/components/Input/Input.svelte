<script>
  import Icon from "../Icon/Icon.svelte";
  /**
   * RealTalk Input — canvas artboard 03 "Fields".
   *  - kind="search": a 48px pill with a line magnifier.
   *  - kind="text":   a 56px Squircle 24 field. The label sits inside and floats up to meta
   *    size when the field is focused or filled. Focus: a 2px Blue edge. Error: a 2px Error
   *    edge and the message under the field.
   *  - kind="multiline": the text field for a paragraph. It starts at 56px (`rows` sets the
   *    resting height) and grows with its text; same label, edges and error. No clear button
   *    (one stray tap shouldn't wipe a paragraph) and Enter is a new line, not the next field.
   * A clear button (Ink 2 circle, 44px target) shows whenever there's a value.
   * Pressing Enter moves focus to the next field (data-next), like the canvas.
   */
  let {
    kind = "text", // 'text' | 'search' | 'multiline'
    rows = 2, // multiline: lines tall at rest
    label = "",
    placeholder = "",
    value = $bindable(""),
    error = "",
    disabled = false,
    inputmode = undefined, // e.g. 'decimal' for money and rates
    id = undefined,
  } = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `rt-input-${uid}`);
  const errorId = $derived(`${inputId}-error`);
  let input = $state();
  let focused = $state(false);
  const floated = $derived(focused || value !== "");
  const multiline = $derived(kind === "multiline");

  function clear() {
    value = "";
    input?.focus();
  }

  /** Enter moves to the next field on the page, the way the canvas form works. */
  function next(event) {
    if (event.key !== "Enter" || kind !== "text") return;
    const fields = [...document.querySelectorAll("[data-next]")];
    const after = fields[fields.indexOf(event.currentTarget) + 1];
    if (after) {
      event.preventDefault();
      after.focus();
    }
  }
</script>

<div
  class="rt-input rt-input--{kind}"
  class:rt-input--error={!!error}
  class:rt-input--labelled={!!label && kind !== "search"}
  class:rt-input--floated={floated}
>
  <span class="rt-input__field" data-theme={kind === "search" ? "light" : undefined}>
    {#if kind === "search"}
      <span class="rt-input__icon"><Icon name="search" size={20} /></span>
      <label class="rt-input__hidden" for={inputId}
        >{label || placeholder || "Search"}</label
      >
    {:else if label}
      <label class="rt-input__label" for={inputId}>{label}</label>
    {/if}
    {#if multiline}
      <textarea
        bind:this={input}
        id={inputId}
        {rows}
        placeholder={!label || focused ? placeholder : ""}
        {disabled}
        data-next
        bind:value
        onfocus={() => (focused = true)}
        onblur={() => (focused = false)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}></textarea>
    {:else}
      <input
        bind:this={input}
        id={inputId}
        type={kind === "search" ? "search" : "text"}
        placeholder={kind === "search" || !label || focused ? placeholder : ""}
        {disabled}
        {inputmode}
        autocomplete="off"
        data-next
        bind:value
        onfocus={() => (focused = true)}
        onblur={() => (focused = false)}
        onkeydown={next}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}
      />
    {/if}
    {#if value && !disabled && !multiline}
      <button
        type="button"
        class="rt-input__clear"
        onclick={clear}
        aria-label={label ? `Clear ${label}` : "Clear"}
      >
        <span class="rt-input__clear-dot"><Icon name="x" size={10} /></span>
      </button>
    {/if}
  </span>
  {#if error}<span class="rt-input__error" id={errorId}>{error}</span>{/if}
</div>

<style>
  .rt-input {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    font-family: var(--rt-font-family);
  }

  .rt-input__field {
    position: relative;
    display: flex;
    align-items: center;
    height: 3.5rem;
    box-sizing: border-box;
    border-radius: var(--rt-radius-squircle-24);
    corner-shape: var(--rt-corner-shape);
    background: var(--rt-paper);
    border: 1px solid var(--rt-line);
    transition:
      border-color 0.12s ease-out,
      box-shadow 0.12s ease-out;
  }

  .rt-input--multiline .rt-input__field {
    height: auto;
    min-height: 3.5rem;
    align-items: stretch;
  }

  .rt-input--search .rt-input__field {
    height: 3rem;
    border-radius: var(--rt-radius-pill);
    corner-shape: round;
  }

  /* Focus and error thicken the edge to 2px: border + a 1px ring of the same color. */
  .rt-input__field:focus-within {
    border-color: var(--rt-blue);
    box-shadow: 0 0 0 1px var(--rt-blue);
  }
  .rt-input--error .rt-input__field {
    border-color: var(--rt-error);
    box-shadow: 0 0 0 1px var(--rt-error);
  }

  .rt-input__field input {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 0 3.5rem 0 1rem;
    border: 0;
    border-radius: inherit;
    outline: none;
    background: transparent;
    font: inherit;
    font-size: var(--rt-body-size);
    line-height: var(--rt-body-line);
    color: var(--rt-ink);
    -webkit-appearance: none;
    appearance: none;
  }
  /* Multiline: grows with its text where the browser can size a field to its content. */
  .rt-input__field textarea {
    width: 100%;
    box-sizing: border-box;
    min-height: 3.5rem;
    padding: 1rem;
    border: 0;
    border-radius: inherit;
    outline: none;
    background: transparent;
    font: inherit;
    font-size: var(--rt-body-size);
    line-height: var(--rt-body-line);
    color: var(--rt-ink);
    resize: vertical;
    field-sizing: content;
  }
  .rt-input__field textarea::placeholder {
    color: var(--rt-ink-2);
  }
  .rt-input--labelled .rt-input__field textarea {
    padding-top: 1.5625rem;
  }

  .rt-input__field input::-webkit-search-cancel-button {
    display: none;
  }
  .rt-input__field input::placeholder {
    color: var(--rt-ink-2);
  }
  .rt-input--labelled .rt-input__field input {
    padding-top: 1.5625rem;
    padding-bottom: 0.375rem;
  }
  .rt-input--search .rt-input__field input {
    padding: 0 3.25rem 0 3rem;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }

  .rt-input__label {
    position: absolute;
    left: 1rem;
    top: 1rem;
    font-size: var(--rt-body-size);
    line-height: var(--rt-body-line);
    color: var(--rt-ink-2);
    pointer-events: none;
    transition: all 0.12s ease-out;
  }
  .rt-input--floated .rt-input__label {
    top: 0.5rem;
    font-size: var(--rt-meta-size);
    line-height: var(--rt-meta-line);
  }

  .rt-input__hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  .rt-input__icon {
    position: absolute;
    left: 1rem;
    display: flex;
    color: var(--rt-ink);
    pointer-events: none;
  }

  .rt-input__clear {
    position: absolute;
    right: 0.25rem;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 0;
    background: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .rt-input__clear-dot {
    width: 1.25rem;
    height: 1.25rem;
    border-radius: 50%;
    background: var(--rt-ink-2);
    color: var(--rt-paper);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .rt-input__clear:focus-visible {
    outline: var(--rt-focus-ring);
    outline-offset: calc(var(--rt-focus-offset) * -1);
    border-radius: 50%;
  }

  .rt-input__error {
    padding-left: 1rem;
    font-size: var(--rt-meta-size);
    line-height: var(--rt-meta-line);
    letter-spacing: var(--rt-meta-tracking);
    color: var(--rt-error);
  }
</style>
