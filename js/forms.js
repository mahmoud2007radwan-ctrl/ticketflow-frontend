/* TicketFlow forms: client-side validation, confirmations, loading states, small helpers. */
(function () {
    'use strict';

    var TF = window.TicketFlow || {};

    // ------------------------------------------------------------ Validation
    function labelOf(input) {
        return input.getAttribute('data-label') || 'This field';
    }

    function messageFor(input) {
        if (input.dataset.match) {
            var other = document.querySelector(input.dataset.match);
            input.setCustomValidity(other && input.value !== other.value ? 'Passwords do not match.' : '');
        }

        var isText = input.tagName === 'TEXTAREA' || (input.tagName === 'INPUT' && /^(text|search|email|tel|url)$/.test(input.type));
        var value = input.value;

        if (input.required && (value === '' || (isText && value.trim() === ''))) {
            return labelOf(input) + ' is required.';
        }
        if (value !== '' && input.minLength > 0 && value.length < input.minLength) {
            return labelOf(input) + ' must be at least ' + input.minLength + ' characters.';
        }
        if (input.maxLength > 0 && value.length > input.maxLength) {
            return labelOf(input) + ' must be at most ' + input.maxLength + ' characters.';
        }
        if (input.type === 'email' && value !== '' && input.validity.typeMismatch) {
            return 'Enter a valid email address.';
        }
        if (input.validity.customError) {
            return input.validationMessage;
        }
        return '';
    }

    function show(input, message) {
        var field = input.closest('.field');
        if (!field) return;

        var target = field.querySelector('.field-error');
        if (target) target.textContent = message;

        field.classList.toggle('has-error', message !== '');
        input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
    }

    function validateInput(input) {
        var message = messageFor(input);
        show(input, message);
        return message === '';
    }

    function isCheckable(el) {
        return el.disabled || el.type === 'hidden' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'submit' || el.type === 'button';
    }

    // Mark fields that came back from the server with an error.
    document.querySelectorAll('.field').forEach(function (field) {
        var error = field.querySelector('.field-error');
        if (error && error.textContent.trim() !== '') {
            field.classList.add('has-error');
            var input = field.querySelector('input, select, textarea');
            if (input) input.setAttribute('aria-invalid', 'true');
        }
    });

    document.querySelectorAll('form[novalidate]').forEach(function (form) {
        form.querySelectorAll('input, select, textarea').forEach(function (input) {
            if (isCheckable(input)) return;

            input.addEventListener('blur', function () {
                input.dataset.touched = '1';
                validateInput(input);
            });

            var revalidate = function () {
                var field = input.closest('.field');
                if (input.dataset.touched || (field && field.classList.contains('has-error'))) validateInput(input);
            };
            input.addEventListener('input', revalidate);
            input.addEventListener('change', revalidate);

            // Changing the password should re-check its confirmation field.
            if (input.id) {
                document.querySelectorAll('[data-match="#' + input.id + '"]').forEach(function (confirmInput) {
                    input.addEventListener('input', function () {
                        if (confirmInput.value !== '') validateInput(confirmInput);
                    });
                });
            }
        });
    });

    // ---------------------------------------------------------------- Submit
    document.addEventListener('submit', function (event) {
        var form = event.target;
        if (!(form instanceof HTMLFormElement)) return;

        if (form.dataset.submitting) {
            event.preventDefault();
            return;
        }

        if (form.noValidate) {
            var firstInvalid = null;
            form.querySelectorAll('input, select, textarea').forEach(function (input) {
                if (isCheckable(input)) return;
                if (!validateInput(input) && !firstInvalid) firstInvalid = input;
            });

            if (firstInvalid) {
                event.preventDefault();
                firstInvalid.focus();
                return;
            }
        }

        var submitter = event.submitter || null;

        if (form.hasAttribute('data-confirm') && !form.dataset.confirmed) {
            event.preventDefault();
            TF.confirm({
                title: form.getAttribute('data-confirm-title'),
                message: form.getAttribute('data-confirm'),
                confirmLabel: form.getAttribute('data-confirm-label'),
                tone: form.getAttribute('data-confirm-tone') || 'danger'
            }).then(function (accepted) {
                if (!accepted) return;
                form.dataset.confirmed = '1';
                if (typeof form.requestSubmit === 'function') {
                    form.requestSubmit(submitter || undefined);
                } else {
                    form.submit();
                }
            });
            return;
        }

        form.dataset.submitting = '1';
        if (TF.showLoading) TF.showLoading();

        if (submitter && !form.hasAttribute('data-no-loading')) {
            submitter.classList.add('is-loading');
            submitter.setAttribute('aria-busy', 'true');
        }
    });

    window.addEventListener('pageshow', function () {
        document.querySelectorAll('form[data-confirmed]').forEach(function (form) {
            delete form.dataset.confirmed;
        });
    });

    // ------------------------------------------------------ Dynamic filtering
    document.querySelectorAll('select[data-autosubmit]').forEach(function (select) {
        select.addEventListener('change', function () {
            var form = select.form;
            if (!form) return;
            if (typeof form.requestSubmit === 'function') form.requestSubmit();
            else form.submit();
        });
    });

    // ---------------------------------------------------- Password visibility
    document.querySelectorAll('[data-toggle-password]').forEach(function (button) {
        var input = button.closest('.input-group').querySelector('input');
        button.addEventListener('click', function () {
            var reveal = input.type === 'password';
            input.type = reveal ? 'text' : 'password';
            button.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
            button.firstElementChild.className = reveal ? 'bi bi-eye-slash' : 'bi bi-eye';
        });
    });

    // ------------------------------------------------------ Character counters
    document.querySelectorAll('textarea[data-counter]').forEach(function (textarea) {
        var max = textarea.maxLength;
        if (!max || max < 0) return;

        var counter = document.createElement('span');
        counter.className = 'field-counter';
        textarea.insertAdjacentElement('afterend', counter);

        var update = function () { counter.textContent = textarea.value.length + ' / ' + max; };
        textarea.addEventListener('input', update);
        update();
    });
})();
