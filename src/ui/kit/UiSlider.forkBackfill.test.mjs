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
  // A held slider takes another directive, so each case runs for both.
  for (const hold of [false, true]) {
    assert.match(await render({ hold, modelValue: 40 }), / value="40"/);
    assert.match(await render({ hold, modelValue: 0 }), / value="0"/);
    assert.match(
      await render({ hold, modelValue: null, value: '7' }),
      / value="7"/,
    );
  }
});
