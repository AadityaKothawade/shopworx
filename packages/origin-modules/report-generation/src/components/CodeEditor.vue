<template>
  <div class="code-editor-wrapper">
    <div class="editor-toolbar d-flex align-center px-3 py-1">
      <v-icon x-small :color="langColor" class="mr-2">
        {{ langIcon }}
      </v-icon>
      <span class="text-caption font-weight-medium t-light">
        {{ title }}
      </span>
      <v-spacer />
      <v-btn icon x-small title="Format" @click="formatCode">
        <v-icon small color="grey lighten-1">
          mdi-format-align-left
        </v-icon>
      </v-btn>
      <v-btn icon x-small title="Copy" @click="copyCode">
        <v-icon small color="grey lighten-1">
          mdi-content-copy
        </v-icon>
      </v-btn>
    </div>
    <div class="editor-body d-flex">
      <div class="line-numbers" ref="lineNumbers">
        <div
          v-for="n in lineCount"
          :key="n"
          class="line-number"
          :class="{ 'err-line': errorLines.includes(n) }"
        >{{ n }}</div>
      </div>
      <textarea
        ref="codeInput"
        :value="value"
        class="code-input"
        spellcheck="false"
        :placeholder="placeholder"
        @input="onInput"
        @scroll="syncScroll"
        @keydown.tab.prevent="insertTab"
      />
    </div>
    <div v-if="syntaxErrors.length" class="errors-panel px-3 py-2">
      <div
        v-for="(err, i) in syntaxErrors"
        :key="i"
        class="err-item d-flex align-center mb-1"
      >
        <v-icon x-small color="error" class="mr-2">
          mdi-close-circle
        </v-icon>
        <span class="text-caption error--text">
          Line {{ err.line }}: {{ err.message }}
        </span>
      </div>
    </div>
    <div class="editor-status px-3 py-1 d-flex align-center">
      <v-icon
        x-small
        :color="syntaxErrors.length ? 'error' : 'success'"
        class="mr-1"
      >
        {{ syntaxErrors.length
          ? 'mdi-alert-circle' : 'mdi-check-circle' }}
      </v-icon>
      <span class="text-caption st-text">
        {{ syntaxErrors.length
          ? `${syntaxErrors.length} error(s)`
          : 'No errors' }}
      </span>
      <v-spacer />
      <span class="text-caption st-text">
        {{ lineCount }} lines
      </span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CodeEditor',
  props: {
    value: { type: String, default: '' },
    language: {
      type: String,
      default: 'xml',
      validator: (v) => ['xml', 'velocity'].includes(v),
    },
    title: { type: String, default: 'Code Editor' },
    placeholder: { type: String, default: '' },
  },
  computed: {
    lineCount() {
      if (!this.value) return 1;
      return this.value.split('\n').length;
    },
    langColor() {
      return this.language === 'xml' ? 'cyan' : 'green';
    },
    langIcon() {
      return this.language === 'xml'
        ? 'mdi-xml' : 'mdi-code-braces';
    },
    syntaxErrors() {
      if (!this.value) return [];
      return this.language === 'xml'
        ? this.validateXml(this.value)
        : this.validateVelocity(this.value);
    },
    errorLines() {
      return this.syntaxErrors.map((e) => e.line);
    },
  },
  methods: {
    onInput(e) { this.$emit('input', e.target.value); },
    syncScroll() {
      const ta = this.$refs.codeInput;
      const ln = this.$refs.lineNumbers;
      if (ln && ta) { ln.scrollTop = ta.scrollTop; }
    },
    insertTab(e) {
      const ta = e.target;
      const s = ta.selectionStart;
      const end = ta.selectionEnd;
      const nv = `${this.value.substring(0, s)}`
        + `  ${this.value.substring(end)}`;
      this.$emit('input', nv);
      this.$nextTick(() => {
        ta.selectionStart = s + 2;
        ta.selectionEnd = s + 2;
      });
    },
    copyCode() {
      if (navigator.clipboard && this.value) {
        navigator.clipboard.writeText(this.value);
      }
    },
    formatCode() {
      if (this.language === 'xml') {
        this.$emit('input', this.formatXml(this.value));
      }
    },
    formatXml(xml) {
      if (!xml) return '';
      let f = '';
      let ind = 0;
      const lines = xml
        .replace(/>\s*</g, '>\n<').split('\n');
      lines.forEach((line) => {
        const t = line.trim();
        if (!t) return;
        if (t.startsWith('</')) ind -= 1;
        f += `${'  '.repeat(Math.max(0, ind))}${t}\n`;
        if (
          t.startsWith('<')
          && !t.startsWith('</')
          && !t.endsWith('/>')
          && !t.includes('</')
        ) { ind += 1; }
      });
      return f.trimEnd();
    },
    validateXml(xml) {
      const errors = [];
      const lines = xml.split('\n');
      const stack = [];
      lines.forEach((line, idx) => {
        const ln = idx + 1;
        const t = line.trim();
        const dq = (t.match(/"/g) || []).length;
        if (dq % 2 !== 0) {
          errors.push({
            line: ln,
            message: 'Unclosed double quote',
          });
        }
        const open = t.match(/^<([a-zA-Z][\w-:]*)[\s>]/);
        if (open && !t.endsWith('/>') && !t.includes('</')) {
          stack.push({ tag: open[1], line: ln });
        }
        const close = t.match(/^<\/([a-zA-Z][\w-:]*)>/);
        if (close) {
          const last = stack.pop();
          if (!last) {
            errors.push({
              line: ln,
              message: 'Unexpected closing tag'
                + ` </${close[1]}>`,
            });
          } else if (last.tag !== close[1]) {
            errors.push({
              line: ln,
              message: `Expected </${last.tag}>`
                + ` but found </${close[1]}>`,
            });
          }
        }
      });
      stack.forEach((item) => {
        errors.push({
          line: item.line,
          message: `Unclosed tag <${item.tag}>`,
        });
      });
      return errors.slice(0, 10);
    },
    validateVelocity(vm) {
      const errors = [];
      const lines = vm.split('\n');
      let fc = 0;
      let ic = 0;
      lines.forEach((line, idx) => {
        const ln = idx + 1;
        const t = line.trim();
        if (t.match(/#foreach\s*\(/)) fc += 1;
        if (t.match(/#if\s*\(/)) ic += 1;
        if (t === '#end') {
          if (fc > 0) fc -= 1;
          else if (ic > 0) ic -= 1;
        }
        if (t.startsWith('#set') && !t.match(
          /#set\s*\(\s*\$/,
        )) {
          errors.push({
            line: ln,
            message: '#set requires ($var = value)',
          });
        }
      });
      if (fc > 0) {
        errors.push({
          line: 1,
          message: `${fc} unclosed #foreach`,
        });
      }
      if (ic > 0) {
        errors.push({
          line: 1,
          message: `${ic} unclosed #if`,
        });
      }
      return errors.slice(0, 10);
    },
  },
};
</script>

<style scoped>
.code-editor-wrapper {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #1e1e2e;
}
.editor-toolbar {
  background: #2d2d3d;
  border-bottom: 1px solid #3d3d4d;
}
.t-light { color: #cdd6f4; }
.editor-body {
  position: relative;
  min-height: 200px;
  max-height: 450px;
}
.line-numbers {
  width: 44px;
  padding: 12px 8px 12px 4px;
  background: #181825;
  overflow: hidden;
  text-align: right;
  user-select: none;
  flex-shrink: 0;
}
.line-number {
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  color: #6c7086;
  height: 19.2px;
}
.err-line { color: #f38ba8; background: rgba(243,139,168,0.1); }
.code-input {
  flex: 1;
  resize: none;
  border: none;
  outline: none;
  padding: 12px;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  color: #cdd6f4;
  background: transparent;
  overflow-y: auto;
  white-space: pre;
  tab-size: 2;
  min-height: 200px;
  max-height: 450px;
}
.code-input::placeholder { color: #6c7086; }
.errors-panel {
  background: #1e1e2e;
  border-top: 1px solid #f38ba8;
  max-height: 80px;
  overflow-y: auto;
}
.editor-status {
  background: #181825;
  border-top: 1px solid #3d3d4d;
}
.st-text { color: #a6adc8; }
</style>
