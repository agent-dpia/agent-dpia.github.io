import {phrase} from './i18n.js';
import {
  renderMarkdown
} from './markdown.js';
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  if (tag === 'textarea' || tag === 'input') el.setAttribute('spellcheck', 'false');
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = v;
    else if (k === 'open') el.open = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}
export const button = (label, fn, cls = '') => h('button', {
  type: 'button',
  class: cls,
  onclick: fn
}, label);
export const link = (text, route, cls = '') => h('a', {
  href: '#' + route,
  class: cls
}, text);
export function md(text, path = '', locale) {
  const el = h('div', {
    class: 'markdown'
  });
  el.innerHTML = renderMarkdown(text, path, locale);
  return el;
}
export function sourceDetails(title, text, path = '') {
  return h('details', {
    class: 'details-source'
  }, h('summary', {}, title), h('div', {
    class: 'details-body'
  }, md(text.replace(/<a id="[a-z0-9._-]+"><\/a>/gi, ''), path)));
}
let controlId = 0;
export function field(label, obj, key, change, {
  options = null,
  small = false,
  rows = 3,
  id = null,
  attrs = {}
} = {}) {
  const inputId = attrs.id || id || `control-${++controlId}`;
  let control;
  if (options) {
    control = h('select', {
      id: inputId,
      ...attrs,
      onchange: () => {
        obj[key] = control.value;
        change();
      }
    }, Object.entries(options).map(([v, title]) => h('option', {
      value: v
    }, title)));
    control.value = obj[key];
  } else {
    control = h(small ? 'input' : 'textarea', {
      id: inputId,
      ...(small ? {
        type: 'text'
      } : {
        rows
      }),
      maxlength: 30000,
      ...attrs,
      oninput: () => {
        obj[key] = control.value;
        change();
      }
    });
    control.value = obj[key];
  }
  return h('label', {
    class: 'field',
    for: inputId
  }, h('span', {}, label), control);
}
export function modal(title, body, actions) {
  return new Promise(resolve => {
    const titleId = 'dialog-title-' + ++controlId;
    const el = h('dialog', {
      'aria-labelledby': titleId
    }, h('h2', {
      id: titleId
    }, title), body);
    const finish = value => {
      el.close();
      el.remove();
      resolve(value);
    };
    const controls = actions(finish, el);
    el.append(h('div', {
      class: 'actions'
    }, controls));
    el.addEventListener('cancel', e => {
      e.preventDefault();
      finish(null);
    });
    document.querySelector('#dialog-root').append(el);
    el.showModal();
  });
}
export function askName(title, current = '', action = phrase('Potvrdiť'), label = phrase('Názov DPIA')) {
  const obj = {
    name: current
  };
  const control = field(label, obj, 'name', () => {}, {
    small: true,
    attrs: {
      maxlength: 200,
      required: true,
      autocomplete: 'off'
    }
  });
  const nameInput = control.querySelector('input');
  nameInput.autofocus = true;
  nameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      nameInput.closest('dialog').querySelector('button.primary').click();
    }
  });
  return modal(title, h('div', {}, control, h('p', {
    class: 'hint'
  }, phrase('Názov slúži iba na rozlíšenie záznamov uložených v tomto prehliadači.'))), (finish, el) => [button(phrase('Zrušiť'), () => finish(null)),
    button(action, () => {
      const input = el.querySelector('input');
      input.setCustomValidity('');
      if (!input.value.trim()) {
        input.setCustomValidity(phrase('Zadajte názov.'));
        input.reportValidity();
        return;
      }
      finish(input.value.trim());
    }, 'primary')
  ]);
}
export function confirmAction(title, text, label = phrase('Potvrdiť')) {
  return modal(title, h('p', {}, text), finish => [button(phrase('Zrušiť'), () => finish(false)), button(label, () => finish(true), 'danger')]);
}
export function download(text, filename, mime = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], {
    type: mime
  }));
  const a = h('a', {
    href: url,
    download: filename
  });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
