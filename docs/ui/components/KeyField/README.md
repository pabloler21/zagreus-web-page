# KeyField

The input for the user's own LLM API key, with where it is stored and errors from the provider.

**Use** in Settings → Coach. Mono input with a key icon; helper text with a lock icon says the key stays in the phone's secure storage and goes straight to the provider. When the provider rejects the key, the border goes to 2px `alert` and the message appears with a warning icon. Mask all but the last 4 characters once saved.

**The consumer provides** the value, the validation state and the provider's error.

**Don't** suggest that the key is sent to a Zagreus server: there is none.
