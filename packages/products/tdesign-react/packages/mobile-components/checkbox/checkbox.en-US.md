:: BASE_DOC ::

## API

### Checkbox Props

name | type | default | description | required
-- | -- | -- | -- | --
className | String | - | className of component | N
style | Object | - | CSS(Cascading Style Sheets)，Typescript: `React.CSSProperties` | N
block | Boolean | true | \- | N
borderless | Boolean | undefined | \- | N
checkAll | Boolean | false | \- | N
checked | Boolean | false | \- | N
defaultChecked | Boolean | false | uncontrolled property | N
children | TNode | - | Typescript: `string \| TNode`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/common.ts) | N
content | TNode | - | Typescript: `string \| TNode`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/common.ts) | N
contentDisabled | Boolean | - | \- | N
disabled | Boolean | undefined | \- | N
icon | String / Boolean / Array | 'circle' | Typescript: `CheckboxIconType` `type CheckboxIconType = 'circle' \| 'line' \| 'rectangle' \| boolean \| Array<TNode \| String>;`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/common.ts). [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/checkbox/type.ts) | N
indeterminate | Boolean | false | \- | N
label | TNode | - | Typescript: `string \| TNode`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/common.ts) | N
maxContentRow | Number | 5 | \- | N
maxLabelRow | Number | 3 | \- | N
name | String | - | \- | N
placement | String | left | options: left/right | N
readonly | Boolean | undefined | \- | N
value | String / Number / Boolean | - | value of checkbox. Typescript: `string \| number \| boolean` | N
onChange | Function |  | Typescript: `(checked: boolean, context: { e: ChangeEvent }) => void`<br/> | N


### CheckboxGroup Props

name | type | default | description | required
-- | -- | -- | -- | --
className | String | - | className of component | N
style | Object | - | CSS(Cascading Style Sheets)，Typescript: `React.CSSProperties` | N
borderless | Boolean | false | \- | N
direction | String | vertical | `1.0.0`. Radio option arrangement. options: vertical/horizontal | N
disabled | Boolean | undefined | \- | N
keys | Object | - | Typescript: `KeysType`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/common.ts) | N
max | Number | undefined | \- | N
name | String | - | \- | N
options | Array | - | Typescript: `Array<CheckboxOption>` `type CheckboxOption = string \| number \| CheckboxOptionObj` `interface CheckboxOptionObj extends TdCheckboxProps { text?: string; }`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/checkbox/type.ts) | N
readonly | Boolean | undefined | \- | N
value | Array | [] | Typescript: `T` `type CheckboxGroupValue = Array<string \| number \| boolean>`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/checkbox/type.ts) | N
defaultValue | Array | [] | uncontrolled property. Typescript: `T` `type CheckboxGroupValue = Array<string \| number \| boolean>`. [see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/checkbox/type.ts) | N
onChange | Function |  | Typescript: `(value: T, context: CheckboxGroupChangeContext) => void`<br/>[see more ts definition](https://github.com/Tencent/tdesign-react/blob/develop/packages/mobile-components/checkbox/type.ts). <br/>`interface CheckboxGroupChangeContext { e: Event; current: string \| number; option: CheckboxOption \| TdCheckboxProps; type: 'check' \| 'uncheck' }`<br/> | N
