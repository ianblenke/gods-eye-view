import test from 'node:test';
import assert from 'node:assert/strict';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import UiSlider from './UiSlider.js';

const render = (props) =>
  renderToString(
    createSSRApp({ render: () => h(UiSlider, { min: 0, max: 100, ...props }) }),
  );

test('[slider-markup-001] server markup carries the model, and a null model keeps the value of the caller', async () => {
  assert.match(await render({ modelValue: 40 }), / value="40"/);
  assert.match(await render({ modelValue: null, value: '7' }), / value="7"/);
});
