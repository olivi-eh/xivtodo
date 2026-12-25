export default defineAppConfig({
  ui: {
    colors: {
      primary: "emerald",
      neutral: "neutral",
    },
    card: {
      slots: {
        root: "rounded-xl overflow-hidden",
      },
    },
    pageHeader: {
      slots: {
        root: "relative border-b border-default py-5 sm:py-6",
        headline: "mb-2 text-xs sm:text-sm font-medium text-primary flex items-center gap-1.5",
        title: "font-display text-2xl sm:text-3xl font-bold tracking-tight text-highlighted",
        description: "text-sm sm:text-base text-muted",
      },
      variants: {
        title: {
          true: {
            description: "mt-1.5",
          },
        },
      },
    },
    dropdownMenu: {
      slots: {
        item: "group relative w-full flex items-center select-none outline-none before:absolute before:z-[-1] before:inset-px before:rounded-md data-disabled:cursor-not-allowed data-disabled:opacity-75",
      },
    },
    formField: {
      slots: {
        labelWrapper: "flex flex-wrap content-center items-center justify-between gap-x-3 gap-y-1",
        description: "text-muted mt-0.5",
      },
      variants: {
        orientation: {
          vertical: {
            container: "mt-2.5",
          },
        },
      },
    },
    input: {
      variants: {
        size: {
          sm: {
            base: "px-3 py-1.5 text-sm/5 gap-1.5",
            leading: "ps-3",
            trailing: "pe-3",
            leadingIcon: "size-3.5",
            trailingIcon: "size-3.5",
          },
          md: {
            base: "px-3 py-2 text-base/5 gap-2",
            leading: "ps-3",
            trailing: "pe-3",
            leadingIcon: "size-4",
            trailingIcon: "size-4",
          },
          lg: {
            base: "px-3.5 py-2.5 text-base/5 gap-2",
            leading: "ps-3.5",
            trailing: "pe-3.5",
            leadingIcon: "size-4.5",
            trailingIcon: "size-4.5",
          },
        },
      },
      compoundVariants: [
        { leading: true, size: "sm", class: "ps-8.5" },
        { leading: true, size: "md", class: "ps-9.5" },
        { leading: true, size: "lg", class: "ps-10.5" },
        { trailing: true, size: "sm", class: "pe-8.5" },
        { trailing: true, size: "md", class: "pe-9.5" },
        { trailing: true, size: "lg", class: "pe-10.5" },
      ],
    },
    icons: {
      arrowDown: "i-fa-solid-arrow-down",
      arrowLeft: "i-fa-solid-arrow-left",
      arrowRight: "i-fa-solid-arrow-right",
      arrowUp: "i-fa-solid-arrow-up",
      caution: "i-fa-solid-circle-exclamation",
      check: "i-fa-solid-check",
      chevronDoubleLeft: "i-fa-solid-angles-left",
      chevronDoubleRight: "i-fa-solid-angles-right",
      chevronDown: "i-fa-solid-chevron-down",
      chevronLeft: "i-fa-solid-chevron-left",
      chevronRight: "i-fa-solid-chevron-right",
      chevronUp: "i-fa-solid-chevron-up",
      close: "i-fa-solid-xmark",
      copy: "i-fa-solid-copy",
      copyCheck: "i-fa-solid-clipboard-check",
      dark: "i-fa-solid-moon",
      drag: "i-fa-solid-grip-lines",
      edit: "i-fa-solid-pen",
      ellipsis: "i-fa-solid-ellipsis",
      error: "i-fa-solid-circle-xmark",
      external: "i-fa-solid-arrow-up-right-from-square",
      eye: "i-fa-solid-eye",
      eyeOff: "i-fa-solid-eye-slash",
      file: "i-fa-solid-file",
      folder: "i-fa-solid-folder",
      folderOpen: "i-fa-solid-folder-open",
      hash: "i-fa-solid-hashtag",
      info: "i-fa-solid-circle-info",
      light: "i-fa-solid-sun",
      loading: "i-fa-solid-circle-notch",
      menu: "i-fa-solid-bars",
      minus: "i-fa-solid-minus",
      panelClose: "i-fa-solid-table-columns",
      panelOpen: "i-fa-solid-table-columns",
      plus: "i-fa-solid-plus",
      reload: "i-fa-solid-rotate-left",
      search: "i-fa-solid-magnifying-glass",
      stop: "i-fa-solid-square",
      star: "i-fa-solid-star",
      success: "i-fa-solid-circle-check",
      system: "i-fa-solid-desktop",
      tip: "i-fa-solid-lightbulb",
      trash: "i-fa-solid-trash-can",
      upload: "i-fa-solid-upload",
      warning: "i-fa-solid-triangle-exclamation",
    },
  },
});
