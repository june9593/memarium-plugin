#!/usr/bin/env node
import{createRequire}from'module';const require=createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x2) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x2, {
  get: (a, b2) => (typeof require !== "undefined" ? require : a)[b2]
}) : x2)(function(x2) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x2 + '" is not supported');
});
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/commander/lib/error.js
var require_error = __commonJS({
  "node_modules/commander/lib/error.js"(exports) {
    var CommanderError2 = class extends Error {
      /**
       * Constructs the CommanderError class
       * @param {number} exitCode suggested exit code which could be used with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       */
      constructor(exitCode2, code, message) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
        this.code = code;
        this.exitCode = exitCode2;
        this.nestedError = void 0;
      }
    };
    var InvalidArgumentError2 = class extends CommanderError2 {
      /**
       * Constructs the InvalidArgumentError class
       * @param {string} [message] explanation of why argument is invalid
       */
      constructor(message) {
        super(1, "commander.invalidArgument", message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
      }
    };
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
  }
});

// node_modules/commander/lib/argument.js
var require_argument = __commonJS({
  "node_modules/commander/lib/argument.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Argument2 = class {
      /**
       * Initialize a new command argument with the given name and description.
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @param {string} name
       * @param {string} [description]
       */
      constructor(name, description) {
        this.description = description || "";
        this.variadic = false;
        this.parseArg = void 0;
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.argChoices = void 0;
        switch (name[0]) {
          case "<":
            this.required = true;
            this._name = name.slice(1, -1);
            break;
          case "[":
            this.required = false;
            this._name = name.slice(1, -1);
            break;
          default:
            this.required = true;
            this._name = name;
            break;
        }
        if (this._name.length > 3 && this._name.slice(-3) === "...") {
          this.variadic = true;
          this._name = this._name.slice(0, -3);
        }
      }
      /**
       * Return argument name.
       *
       * @return {string}
       */
      name() {
        return this._name;
      }
      /**
       * @package
       */
      _concatValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        return previous.concat(value);
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Argument}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Set the custom handler for processing CLI command arguments into argument values.
       *
       * @param {Function} [fn]
       * @return {Argument}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Only allow argument value to be one of choices.
       *
       * @param {string[]} values
       * @return {Argument}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Make argument required.
       *
       * @returns {Argument}
       */
      argRequired() {
        this.required = true;
        return this;
      }
      /**
       * Make argument optional.
       *
       * @returns {Argument}
       */
      argOptional() {
        this.required = false;
        return this;
      }
    };
    function humanReadableArgName(arg) {
      const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
      return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
    }
    exports.Argument = Argument2;
    exports.humanReadableArgName = humanReadableArgName;
  }
});

// node_modules/commander/lib/help.js
var require_help = __commonJS({
  "node_modules/commander/lib/help.js"(exports) {
    var { humanReadableArgName } = require_argument();
    var Help2 = class {
      constructor() {
        this.helpWidth = void 0;
        this.sortSubcommands = false;
        this.sortOptions = false;
        this.showGlobalOptions = false;
      }
      /**
       * Get an array of the visible subcommands. Includes a placeholder for the implicit help command, if there is one.
       *
       * @param {Command} cmd
       * @returns {Command[]}
       */
      visibleCommands(cmd) {
        const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
        const helpCommand = cmd._getHelpCommand();
        if (helpCommand && !helpCommand._hidden) {
          visibleCommands.push(helpCommand);
        }
        if (this.sortSubcommands) {
          visibleCommands.sort((a, b2) => {
            return a.name().localeCompare(b2.name());
          });
        }
        return visibleCommands;
      }
      /**
       * Compare options for sort.
       *
       * @param {Option} a
       * @param {Option} b
       * @returns {number}
       */
      compareOptions(a, b2) {
        const getSortKey = (option) => {
          return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
        };
        return getSortKey(a).localeCompare(getSortKey(b2));
      }
      /**
       * Get an array of the visible options. Includes a placeholder for the implicit help option, if there is one.
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleOptions(cmd) {
        const visibleOptions = cmd.options.filter((option) => !option.hidden);
        const helpOption = cmd._getHelpOption();
        if (helpOption && !helpOption.hidden) {
          const removeShort = helpOption.short && cmd._findOption(helpOption.short);
          const removeLong = helpOption.long && cmd._findOption(helpOption.long);
          if (!removeShort && !removeLong) {
            visibleOptions.push(helpOption);
          } else if (helpOption.long && !removeLong) {
            visibleOptions.push(
              cmd.createOption(helpOption.long, helpOption.description)
            );
          } else if (helpOption.short && !removeShort) {
            visibleOptions.push(
              cmd.createOption(helpOption.short, helpOption.description)
            );
          }
        }
        if (this.sortOptions) {
          visibleOptions.sort(this.compareOptions);
        }
        return visibleOptions;
      }
      /**
       * Get an array of the visible global options. (Not including help.)
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleGlobalOptions(cmd) {
        if (!this.showGlobalOptions) return [];
        const globalOptions = [];
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          const visibleOptions = ancestorCmd.options.filter(
            (option) => !option.hidden
          );
          globalOptions.push(...visibleOptions);
        }
        if (this.sortOptions) {
          globalOptions.sort(this.compareOptions);
        }
        return globalOptions;
      }
      /**
       * Get an array of the arguments if any have a description.
       *
       * @param {Command} cmd
       * @returns {Argument[]}
       */
      visibleArguments(cmd) {
        if (cmd._argsDescription) {
          cmd.registeredArguments.forEach((argument) => {
            argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
          });
        }
        if (cmd.registeredArguments.find((argument) => argument.description)) {
          return cmd.registeredArguments;
        }
        return [];
      }
      /**
       * Get the command term to show in the list of subcommands.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandTerm(cmd) {
        const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
        return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + // simplistic check for non-help option
        (args ? " " + args : "");
      }
      /**
       * Get the option term to show in the list of options.
       *
       * @param {Option} option
       * @returns {string}
       */
      optionTerm(option) {
        return option.flags;
      }
      /**
       * Get the argument term to show in the list of arguments.
       *
       * @param {Argument} argument
       * @returns {string}
       */
      argumentTerm(argument) {
        return argument.name();
      }
      /**
       * Get the longest command term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestSubcommandTermLength(cmd, helper) {
        return helper.visibleCommands(cmd).reduce((max, command) => {
          return Math.max(max, helper.subcommandTerm(command).length);
        }, 0);
      }
      /**
       * Get the longest option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestOptionTermLength(cmd, helper) {
        return helper.visibleOptions(cmd).reduce((max, option) => {
          return Math.max(max, helper.optionTerm(option).length);
        }, 0);
      }
      /**
       * Get the longest global option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestGlobalOptionTermLength(cmd, helper) {
        return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
          return Math.max(max, helper.optionTerm(option).length);
        }, 0);
      }
      /**
       * Get the longest argument term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestArgumentTermLength(cmd, helper) {
        return helper.visibleArguments(cmd).reduce((max, argument) => {
          return Math.max(max, helper.argumentTerm(argument).length);
        }, 0);
      }
      /**
       * Get the command usage to be displayed at the top of the built-in help.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandUsage(cmd) {
        let cmdName = cmd._name;
        if (cmd._aliases[0]) {
          cmdName = cmdName + "|" + cmd._aliases[0];
        }
        let ancestorCmdNames = "";
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
        }
        return ancestorCmdNames + cmdName + " " + cmd.usage();
      }
      /**
       * Get the description for the command.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandDescription(cmd) {
        return cmd.description();
      }
      /**
       * Get the subcommand summary to show in the list of subcommands.
       * (Fallback to description for backwards compatibility.)
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandDescription(cmd) {
        return cmd.summary() || cmd.description();
      }
      /**
       * Get the option description to show in the list of options.
       *
       * @param {Option} option
       * @return {string}
       */
      optionDescription(option) {
        const extraInfo = [];
        if (option.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (option.defaultValue !== void 0) {
          const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
          if (showDefault) {
            extraInfo.push(
              `default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`
            );
          }
        }
        if (option.presetArg !== void 0 && option.optional) {
          extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
        }
        if (option.envVar !== void 0) {
          extraInfo.push(`env: ${option.envVar}`);
        }
        if (extraInfo.length > 0) {
          return `${option.description} (${extraInfo.join(", ")})`;
        }
        return option.description;
      }
      /**
       * Get the argument description to show in the list of arguments.
       *
       * @param {Argument} argument
       * @return {string}
       */
      argumentDescription(argument) {
        const extraInfo = [];
        if (argument.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (argument.defaultValue !== void 0) {
          extraInfo.push(
            `default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`
          );
        }
        if (extraInfo.length > 0) {
          const extraDescripton = `(${extraInfo.join(", ")})`;
          if (argument.description) {
            return `${argument.description} ${extraDescripton}`;
          }
          return extraDescripton;
        }
        return argument.description;
      }
      /**
       * Generate the built-in help text.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {string}
       */
      formatHelp(cmd, helper) {
        const termWidth = helper.padWidth(cmd, helper);
        const helpWidth = helper.helpWidth || 80;
        const itemIndentWidth = 2;
        const itemSeparatorWidth = 2;
        function formatItem(term, description) {
          if (description) {
            const fullText = `${term.padEnd(termWidth + itemSeparatorWidth)}${description}`;
            return helper.wrap(
              fullText,
              helpWidth - itemIndentWidth,
              termWidth + itemSeparatorWidth
            );
          }
          return term;
        }
        function formatList(textArray) {
          return textArray.join("\n").replace(/^/gm, " ".repeat(itemIndentWidth));
        }
        let output = [`Usage: ${helper.commandUsage(cmd)}`, ""];
        const commandDescription = helper.commandDescription(cmd);
        if (commandDescription.length > 0) {
          output = output.concat([
            helper.wrap(commandDescription, helpWidth, 0),
            ""
          ]);
        }
        const argumentList = helper.visibleArguments(cmd).map((argument) => {
          return formatItem(
            helper.argumentTerm(argument),
            helper.argumentDescription(argument)
          );
        });
        if (argumentList.length > 0) {
          output = output.concat(["Arguments:", formatList(argumentList), ""]);
        }
        const optionList = helper.visibleOptions(cmd).map((option) => {
          return formatItem(
            helper.optionTerm(option),
            helper.optionDescription(option)
          );
        });
        if (optionList.length > 0) {
          output = output.concat(["Options:", formatList(optionList), ""]);
        }
        if (this.showGlobalOptions) {
          const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
            return formatItem(
              helper.optionTerm(option),
              helper.optionDescription(option)
            );
          });
          if (globalOptionList.length > 0) {
            output = output.concat([
              "Global Options:",
              formatList(globalOptionList),
              ""
            ]);
          }
        }
        const commandList = helper.visibleCommands(cmd).map((cmd2) => {
          return formatItem(
            helper.subcommandTerm(cmd2),
            helper.subcommandDescription(cmd2)
          );
        });
        if (commandList.length > 0) {
          output = output.concat(["Commands:", formatList(commandList), ""]);
        }
        return output.join("\n");
      }
      /**
       * Calculate the pad width from the maximum term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      padWidth(cmd, helper) {
        return Math.max(
          helper.longestOptionTermLength(cmd, helper),
          helper.longestGlobalOptionTermLength(cmd, helper),
          helper.longestSubcommandTermLength(cmd, helper),
          helper.longestArgumentTermLength(cmd, helper)
        );
      }
      /**
       * Wrap the given string to width characters per line, with lines after the first indented.
       * Do not wrap if insufficient room for wrapping (minColumnWidth), or string is manually formatted.
       *
       * @param {string} str
       * @param {number} width
       * @param {number} indent
       * @param {number} [minColumnWidth=40]
       * @return {string}
       *
       */
      wrap(str2, width, indent, minColumnWidth = 40) {
        const indents = " \\f\\t\\v\xA0\u1680\u2000-\u200A\u202F\u205F\u3000\uFEFF";
        const manualIndent = new RegExp(`[\\n][${indents}]+`);
        if (str2.match(manualIndent)) return str2;
        const columnWidth = width - indent;
        if (columnWidth < minColumnWidth) return str2;
        const leadingStr = str2.slice(0, indent);
        const columnText = str2.slice(indent).replace("\r\n", "\n");
        const indentString = " ".repeat(indent);
        const zeroWidthSpace = "\u200B";
        const breaks = `\\s${zeroWidthSpace}`;
        const regex = new RegExp(
          `
|.{1,${columnWidth - 1}}([${breaks}]|$)|[^${breaks}]+?([${breaks}]|$)`,
          "g"
        );
        const lines = columnText.match(regex) || [];
        return leadingStr + lines.map((line3, i2) => {
          if (line3 === "\n") return "";
          return (i2 > 0 ? indentString : "") + line3.trimEnd();
        }).join("\n");
      }
    };
    exports.Help = Help2;
  }
});

// node_modules/commander/lib/option.js
var require_option = __commonJS({
  "node_modules/commander/lib/option.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Option2 = class {
      /**
       * Initialize a new `Option` with the given `flags` and `description`.
       *
       * @param {string} flags
       * @param {string} [description]
       */
      constructor(flags, description) {
        this.flags = flags;
        this.description = description || "";
        this.required = flags.includes("<");
        this.optional = flags.includes("[");
        this.variadic = /\w\.\.\.[>\]]$/.test(flags);
        this.mandatory = false;
        const optionFlags = splitOptionFlags(flags);
        this.short = optionFlags.shortFlag;
        this.long = optionFlags.longFlag;
        this.negate = false;
        if (this.long) {
          this.negate = this.long.startsWith("--no-");
        }
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.presetArg = void 0;
        this.envVar = void 0;
        this.parseArg = void 0;
        this.hidden = false;
        this.argChoices = void 0;
        this.conflictsWith = [];
        this.implied = void 0;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Option}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Preset to use when option used without option-argument, especially optional but also boolean and negated.
       * The custom processing (parseArg) is called.
       *
       * @example
       * new Option('--color').default('GREYSCALE').preset('RGB');
       * new Option('--donate [amount]').preset('20').argParser(parseFloat);
       *
       * @param {*} arg
       * @return {Option}
       */
      preset(arg) {
        this.presetArg = arg;
        return this;
      }
      /**
       * Add option name(s) that conflict with this option.
       * An error will be displayed if conflicting options are found during parsing.
       *
       * @example
       * new Option('--rgb').conflicts('cmyk');
       * new Option('--js').conflicts(['ts', 'jsx']);
       *
       * @param {(string | string[])} names
       * @return {Option}
       */
      conflicts(names) {
        this.conflictsWith = this.conflictsWith.concat(names);
        return this;
      }
      /**
       * Specify implied option values for when this option is set and the implied options are not.
       *
       * The custom processing (parseArg) is not called on the implied values.
       *
       * @example
       * program
       *   .addOption(new Option('--log', 'write logging information to file'))
       *   .addOption(new Option('--trace', 'log extra details').implies({ log: 'trace.txt' }));
       *
       * @param {object} impliedOptionValues
       * @return {Option}
       */
      implies(impliedOptionValues) {
        let newImplied = impliedOptionValues;
        if (typeof impliedOptionValues === "string") {
          newImplied = { [impliedOptionValues]: true };
        }
        this.implied = Object.assign(this.implied || {}, newImplied);
        return this;
      }
      /**
       * Set environment variable to check for option value.
       *
       * An environment variable is only used if when processed the current option value is
       * undefined, or the source of the current value is 'default' or 'config' or 'env'.
       *
       * @param {string} name
       * @return {Option}
       */
      env(name) {
        this.envVar = name;
        return this;
      }
      /**
       * Set the custom handler for processing CLI option arguments into option values.
       *
       * @param {Function} [fn]
       * @return {Option}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Whether the option is mandatory and must have a value after parsing.
       *
       * @param {boolean} [mandatory=true]
       * @return {Option}
       */
      makeOptionMandatory(mandatory = true) {
        this.mandatory = !!mandatory;
        return this;
      }
      /**
       * Hide option in help.
       *
       * @param {boolean} [hide=true]
       * @return {Option}
       */
      hideHelp(hide = true) {
        this.hidden = !!hide;
        return this;
      }
      /**
       * @package
       */
      _concatValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        return previous.concat(value);
      }
      /**
       * Only allow option value to be one of choices.
       *
       * @param {string[]} values
       * @return {Option}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Return option name.
       *
       * @return {string}
       */
      name() {
        if (this.long) {
          return this.long.replace(/^--/, "");
        }
        return this.short.replace(/^-/, "");
      }
      /**
       * Return option name, in a camelcase format that can be used
       * as a object attribute key.
       *
       * @return {string}
       */
      attributeName() {
        return camelcase(this.name().replace(/^no-/, ""));
      }
      /**
       * Check if `arg` matches the short or long flag.
       *
       * @param {string} arg
       * @return {boolean}
       * @package
       */
      is(arg) {
        return this.short === arg || this.long === arg;
      }
      /**
       * Return whether a boolean option.
       *
       * Options are one of boolean, negated, required argument, or optional argument.
       *
       * @return {boolean}
       * @package
       */
      isBoolean() {
        return !this.required && !this.optional && !this.negate;
      }
    };
    var DualOptions = class {
      /**
       * @param {Option[]} options
       */
      constructor(options) {
        this.positiveOptions = /* @__PURE__ */ new Map();
        this.negativeOptions = /* @__PURE__ */ new Map();
        this.dualOptions = /* @__PURE__ */ new Set();
        options.forEach((option) => {
          if (option.negate) {
            this.negativeOptions.set(option.attributeName(), option);
          } else {
            this.positiveOptions.set(option.attributeName(), option);
          }
        });
        this.negativeOptions.forEach((value, key) => {
          if (this.positiveOptions.has(key)) {
            this.dualOptions.add(key);
          }
        });
      }
      /**
       * Did the value come from the option, and not from possible matching dual option?
       *
       * @param {*} value
       * @param {Option} option
       * @returns {boolean}
       */
      valueFromOption(value, option) {
        const optionKey = option.attributeName();
        if (!this.dualOptions.has(optionKey)) return true;
        const preset = this.negativeOptions.get(optionKey).presetArg;
        const negativeValue = preset !== void 0 ? preset : false;
        return option.negate === (negativeValue === value);
      }
    };
    function camelcase(str2) {
      return str2.split("-").reduce((str3, word) => {
        return str3 + word[0].toUpperCase() + word.slice(1);
      });
    }
    function splitOptionFlags(flags) {
      let shortFlag;
      let longFlag;
      const flagParts = flags.split(/[ |,]+/);
      if (flagParts.length > 1 && !/^[[<]/.test(flagParts[1]))
        shortFlag = flagParts.shift();
      longFlag = flagParts.shift();
      if (!shortFlag && /^-[^-]$/.test(longFlag)) {
        shortFlag = longFlag;
        longFlag = void 0;
      }
      return { shortFlag, longFlag };
    }
    exports.Option = Option2;
    exports.DualOptions = DualOptions;
  }
});

// node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS({
  "node_modules/commander/lib/suggestSimilar.js"(exports) {
    var maxDistance = 3;
    function editDistance(a, b2) {
      if (Math.abs(a.length - b2.length) > maxDistance)
        return Math.max(a.length, b2.length);
      const d = [];
      for (let i2 = 0; i2 <= a.length; i2++) {
        d[i2] = [i2];
      }
      for (let j2 = 0; j2 <= b2.length; j2++) {
        d[0][j2] = j2;
      }
      for (let j2 = 1; j2 <= b2.length; j2++) {
        for (let i2 = 1; i2 <= a.length; i2++) {
          let cost = 1;
          if (a[i2 - 1] === b2[j2 - 1]) {
            cost = 0;
          } else {
            cost = 1;
          }
          d[i2][j2] = Math.min(
            d[i2 - 1][j2] + 1,
            // deletion
            d[i2][j2 - 1] + 1,
            // insertion
            d[i2 - 1][j2 - 1] + cost
            // substitution
          );
          if (i2 > 1 && j2 > 1 && a[i2 - 1] === b2[j2 - 2] && a[i2 - 2] === b2[j2 - 1]) {
            d[i2][j2] = Math.min(d[i2][j2], d[i2 - 2][j2 - 2] + 1);
          }
        }
      }
      return d[a.length][b2.length];
    }
    function suggestSimilar(word, candidates) {
      if (!candidates || candidates.length === 0) return "";
      candidates = Array.from(new Set(candidates));
      const searchingOptions = word.startsWith("--");
      if (searchingOptions) {
        word = word.slice(2);
        candidates = candidates.map((candidate) => candidate.slice(2));
      }
      let similar = [];
      let bestDistance = maxDistance;
      const minSimilarity = 0.4;
      candidates.forEach((candidate) => {
        if (candidate.length <= 1) return;
        const distance = editDistance(word, candidate);
        const length = Math.max(word.length, candidate.length);
        const similarity = (length - distance) / length;
        if (similarity > minSimilarity) {
          if (distance < bestDistance) {
            bestDistance = distance;
            similar = [candidate];
          } else if (distance === bestDistance) {
            similar.push(candidate);
          }
        }
      });
      similar.sort((a, b2) => a.localeCompare(b2));
      if (searchingOptions) {
        similar = similar.map((candidate) => `--${candidate}`);
      }
      if (similar.length > 1) {
        return `
(Did you mean one of ${similar.join(", ")}?)`;
      }
      if (similar.length === 1) {
        return `
(Did you mean ${similar[0]}?)`;
      }
      return "";
    }
    exports.suggestSimilar = suggestSimilar;
  }
});

// node_modules/commander/lib/command.js
var require_command = __commonJS({
  "node_modules/commander/lib/command.js"(exports) {
    var EventEmitter2 = __require("node:events").EventEmitter;
    var childProcess = __require("node:child_process");
    var path = __require("node:path");
    var fs = __require("node:fs");
    var process3 = __require("node:process");
    var { Argument: Argument2, humanReadableArgName } = require_argument();
    var { CommanderError: CommanderError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2, DualOptions } = require_option();
    var { suggestSimilar } = require_suggestSimilar();
    var Command2 = class _Command extends EventEmitter2 {
      /**
       * Initialize a new `Command`.
       *
       * @param {string} [name]
       */
      constructor(name) {
        super();
        this.commands = [];
        this.options = [];
        this.parent = null;
        this._allowUnknownOption = false;
        this._allowExcessArguments = true;
        this.registeredArguments = [];
        this._args = this.registeredArguments;
        this.args = [];
        this.rawArgs = [];
        this.processedArgs = [];
        this._scriptPath = null;
        this._name = name || "";
        this._optionValues = {};
        this._optionValueSources = {};
        this._storeOptionsAsProperties = false;
        this._actionHandler = null;
        this._executableHandler = false;
        this._executableFile = null;
        this._executableDir = null;
        this._defaultCommandName = null;
        this._exitCallback = null;
        this._aliases = [];
        this._combineFlagAndOptionalValue = true;
        this._description = "";
        this._summary = "";
        this._argsDescription = void 0;
        this._enablePositionalOptions = false;
        this._passThroughOptions = false;
        this._lifeCycleHooks = {};
        this._showHelpAfterError = false;
        this._showSuggestionAfterError = true;
        this._outputConfiguration = {
          writeOut: (str2) => process3.stdout.write(str2),
          writeErr: (str2) => process3.stderr.write(str2),
          getOutHelpWidth: () => process3.stdout.isTTY ? process3.stdout.columns : void 0,
          getErrHelpWidth: () => process3.stderr.isTTY ? process3.stderr.columns : void 0,
          outputError: (str2, write) => write(str2)
        };
        this._hidden = false;
        this._helpOption = void 0;
        this._addImplicitHelpCommand = void 0;
        this._helpCommand = void 0;
        this._helpConfiguration = {};
      }
      /**
       * Copy settings that are useful to have in common across root command and subcommands.
       *
       * (Used internally when adding a command using `.command()` so subcommands inherit parent settings.)
       *
       * @param {Command} sourceCommand
       * @return {Command} `this` command for chaining
       */
      copyInheritedSettings(sourceCommand) {
        this._outputConfiguration = sourceCommand._outputConfiguration;
        this._helpOption = sourceCommand._helpOption;
        this._helpCommand = sourceCommand._helpCommand;
        this._helpConfiguration = sourceCommand._helpConfiguration;
        this._exitCallback = sourceCommand._exitCallback;
        this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
        this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
        this._allowExcessArguments = sourceCommand._allowExcessArguments;
        this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
        this._showHelpAfterError = sourceCommand._showHelpAfterError;
        this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
        return this;
      }
      /**
       * @returns {Command[]}
       * @private
       */
      _getCommandAndAncestors() {
        const result = [];
        for (let command = this; command; command = command.parent) {
          result.push(command);
        }
        return result;
      }
      /**
       * Define a command.
       *
       * There are two styles of command: pay attention to where to put the description.
       *
       * @example
       * // Command implemented using action handler (description is supplied separately to `.command`)
       * program
       *   .command('clone <source> [destination]')
       *   .description('clone a repository into a newly created directory')
       *   .action((source, destination) => {
       *     console.log('clone command called');
       *   });
       *
       * // Command implemented using separate executable file (description is second parameter to `.command`)
       * program
       *   .command('start <service>', 'start named service')
       *   .command('stop [service]', 'stop named service, or all if no name supplied');
       *
       * @param {string} nameAndArgs - command name and arguments, args are `<required>` or `[optional]` and last may also be `variadic...`
       * @param {(object | string)} [actionOptsOrExecDesc] - configuration options (for action), or description (for executable)
       * @param {object} [execOpts] - configuration options (for executable)
       * @return {Command} returns new command for action handler, or `this` for executable command
       */
      command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
        let desc = actionOptsOrExecDesc;
        let opts = execOpts;
        if (typeof desc === "object" && desc !== null) {
          opts = desc;
          desc = null;
        }
        opts = opts || {};
        const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const cmd = this.createCommand(name);
        if (desc) {
          cmd.description(desc);
          cmd._executableHandler = true;
        }
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        cmd._hidden = !!(opts.noHelp || opts.hidden);
        cmd._executableFile = opts.executableFile || null;
        if (args) cmd.arguments(args);
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd.copyInheritedSettings(this);
        if (desc) return this;
        return cmd;
      }
      /**
       * Factory routine to create a new unattached command.
       *
       * See .command() for creating an attached subcommand, which uses this routine to
       * create the command. You can override createCommand to customise subcommands.
       *
       * @param {string} [name]
       * @return {Command} new command
       */
      createCommand(name) {
        return new _Command(name);
      }
      /**
       * You can customise the help with a subclass of Help by overriding createHelp,
       * or by overriding Help properties using configureHelp().
       *
       * @return {Help}
       */
      createHelp() {
        return Object.assign(new Help2(), this.configureHelp());
      }
      /**
       * You can customise the help by overriding Help properties using configureHelp(),
       * or with a subclass of Help by overriding createHelp().
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureHelp(configuration) {
        if (configuration === void 0) return this._helpConfiguration;
        this._helpConfiguration = configuration;
        return this;
      }
      /**
       * The default output goes to stdout and stderr. You can customise this for special
       * applications. You can also customise the display of errors by overriding outputError.
       *
       * The configuration properties are all functions:
       *
       *     // functions to change where being written, stdout and stderr
       *     writeOut(str)
       *     writeErr(str)
       *     // matching functions to specify width for wrapping help
       *     getOutHelpWidth()
       *     getErrHelpWidth()
       *     // functions based on what is being written out
       *     outputError(str, write) // used for displaying errors, and not used for displaying help
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureOutput(configuration) {
        if (configuration === void 0) return this._outputConfiguration;
        Object.assign(this._outputConfiguration, configuration);
        return this;
      }
      /**
       * Display the help or a custom message after an error occurs.
       *
       * @param {(boolean|string)} [displayHelp]
       * @return {Command} `this` command for chaining
       */
      showHelpAfterError(displayHelp = true) {
        if (typeof displayHelp !== "string") displayHelp = !!displayHelp;
        this._showHelpAfterError = displayHelp;
        return this;
      }
      /**
       * Display suggestion of similar commands for unknown commands, or options for unknown options.
       *
       * @param {boolean} [displaySuggestion]
       * @return {Command} `this` command for chaining
       */
      showSuggestionAfterError(displaySuggestion = true) {
        this._showSuggestionAfterError = !!displaySuggestion;
        return this;
      }
      /**
       * Add a prepared subcommand.
       *
       * See .command() for creating an attached subcommand which inherits settings from its parent.
       *
       * @param {Command} cmd - new subcommand
       * @param {object} [opts] - configuration options
       * @return {Command} `this` command for chaining
       */
      addCommand(cmd, opts) {
        if (!cmd._name) {
          throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
        }
        opts = opts || {};
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        if (opts.noHelp || opts.hidden) cmd._hidden = true;
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd._checkForBrokenPassThrough();
        return this;
      }
      /**
       * Factory routine to create a new unattached argument.
       *
       * See .argument() for creating an attached argument, which uses this routine to
       * create the argument. You can override createArgument to return a custom argument.
       *
       * @param {string} name
       * @param {string} [description]
       * @return {Argument} new argument
       */
      createArgument(name, description) {
        return new Argument2(name, description);
      }
      /**
       * Define argument syntax for command.
       *
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @example
       * program.argument('<input-file>');
       * program.argument('[output-file]');
       *
       * @param {string} name
       * @param {string} [description]
       * @param {(Function|*)} [fn] - custom argument processing function
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      argument(name, description, fn, defaultValue) {
        const argument = this.createArgument(name, description);
        if (typeof fn === "function") {
          argument.default(defaultValue).argParser(fn);
        } else {
          argument.default(fn);
        }
        this.addArgument(argument);
        return this;
      }
      /**
       * Define argument syntax for command, adding multiple at once (without descriptions).
       *
       * See also .argument().
       *
       * @example
       * program.arguments('<cmd> [env]');
       *
       * @param {string} names
       * @return {Command} `this` command for chaining
       */
      arguments(names) {
        names.trim().split(/ +/).forEach((detail) => {
          this.argument(detail);
        });
        return this;
      }
      /**
       * Define argument syntax for command, adding a prepared argument.
       *
       * @param {Argument} argument
       * @return {Command} `this` command for chaining
       */
      addArgument(argument) {
        const previousArgument = this.registeredArguments.slice(-1)[0];
        if (previousArgument && previousArgument.variadic) {
          throw new Error(
            `only the last argument can be variadic '${previousArgument.name()}'`
          );
        }
        if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
          throw new Error(
            `a default value for a required argument is never used: '${argument.name()}'`
          );
        }
        this.registeredArguments.push(argument);
        return this;
      }
      /**
       * Customise or override default help command. By default a help command is automatically added if your command has subcommands.
       *
       * @example
       *    program.helpCommand('help [cmd]');
       *    program.helpCommand('help [cmd]', 'show help');
       *    program.helpCommand(false); // suppress default help command
       *    program.helpCommand(true); // add help command even if no subcommands
       *
       * @param {string|boolean} enableOrNameAndArgs - enable with custom name and/or arguments, or boolean to override whether added
       * @param {string} [description] - custom description
       * @return {Command} `this` command for chaining
       */
      helpCommand(enableOrNameAndArgs, description) {
        if (typeof enableOrNameAndArgs === "boolean") {
          this._addImplicitHelpCommand = enableOrNameAndArgs;
          return this;
        }
        enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
        const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
        const helpDescription = description ?? "display help for command";
        const helpCommand = this.createCommand(helpName);
        helpCommand.helpOption(false);
        if (helpArgs) helpCommand.arguments(helpArgs);
        if (helpDescription) helpCommand.description(helpDescription);
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Add prepared custom help command.
       *
       * @param {(Command|string|boolean)} helpCommand - custom help command, or deprecated enableOrNameAndArgs as for `.helpCommand()`
       * @param {string} [deprecatedDescription] - deprecated custom description used with custom name only
       * @return {Command} `this` command for chaining
       */
      addHelpCommand(helpCommand, deprecatedDescription) {
        if (typeof helpCommand !== "object") {
          this.helpCommand(helpCommand, deprecatedDescription);
          return this;
        }
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Lazy create help command.
       *
       * @return {(Command|null)}
       * @package
       */
      _getHelpCommand() {
        const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
        if (hasImplicitHelpCommand) {
          if (this._helpCommand === void 0) {
            this.helpCommand(void 0, void 0);
          }
          return this._helpCommand;
        }
        return null;
      }
      /**
       * Add hook for life cycle event.
       *
       * @param {string} event
       * @param {Function} listener
       * @return {Command} `this` command for chaining
       */
      hook(event, listener) {
        const allowedValues = ["preSubcommand", "preAction", "postAction"];
        if (!allowedValues.includes(event)) {
          throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        if (this._lifeCycleHooks[event]) {
          this._lifeCycleHooks[event].push(listener);
        } else {
          this._lifeCycleHooks[event] = [listener];
        }
        return this;
      }
      /**
       * Register callback to use as replacement for calling process.exit.
       *
       * @param {Function} [fn] optional callback which will be passed a CommanderError, defaults to throwing
       * @return {Command} `this` command for chaining
       */
      exitOverride(fn) {
        if (fn) {
          this._exitCallback = fn;
        } else {
          this._exitCallback = (err) => {
            if (err.code !== "commander.executeSubCommandAsync") {
              throw err;
            } else {
            }
          };
        }
        return this;
      }
      /**
       * Call process.exit, and _exitCallback if defined.
       *
       * @param {number} exitCode exit code for using with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       * @return never
       * @private
       */
      _exit(exitCode2, code, message) {
        if (this._exitCallback) {
          this._exitCallback(new CommanderError2(exitCode2, code, message));
        }
        process3.exit(exitCode2);
      }
      /**
       * Register callback `fn` for the command.
       *
       * @example
       * program
       *   .command('serve')
       *   .description('start service')
       *   .action(function() {
       *      // do work here
       *   });
       *
       * @param {Function} fn
       * @return {Command} `this` command for chaining
       */
      action(fn) {
        const listener = (args) => {
          const expectedArgsCount = this.registeredArguments.length;
          const actionArgs = args.slice(0, expectedArgsCount);
          if (this._storeOptionsAsProperties) {
            actionArgs[expectedArgsCount] = this;
          } else {
            actionArgs[expectedArgsCount] = this.opts();
          }
          actionArgs.push(this);
          return fn.apply(this, actionArgs);
        };
        this._actionHandler = listener;
        return this;
      }
      /**
       * Factory routine to create a new unattached option.
       *
       * See .option() for creating an attached option, which uses this routine to
       * create the option. You can override createOption to return a custom option.
       *
       * @param {string} flags
       * @param {string} [description]
       * @return {Option} new option
       */
      createOption(flags, description) {
        return new Option2(flags, description);
      }
      /**
       * Wrap parseArgs to catch 'commander.invalidArgument'.
       *
       * @param {(Option | Argument)} target
       * @param {string} value
       * @param {*} previous
       * @param {string} invalidArgumentMessage
       * @private
       */
      _callParseArg(target, value, previous, invalidArgumentMessage) {
        try {
          return target.parseArg(value, previous);
        } catch (err) {
          if (err.code === "commander.invalidArgument") {
            const message = `${invalidArgumentMessage} ${err.message}`;
            this.error(message, { exitCode: err.exitCode, code: err.code });
          }
          throw err;
        }
      }
      /**
       * Check for option flag conflicts.
       * Register option if no conflicts found, or throw on conflict.
       *
       * @param {Option} option
       * @private
       */
      _registerOption(option) {
        const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
        if (matchingOption) {
          const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
          throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
        }
        this.options.push(option);
      }
      /**
       * Check for command name and alias conflicts with existing commands.
       * Register command if no conflicts found, or throw on conflict.
       *
       * @param {Command} command
       * @private
       */
      _registerCommand(command) {
        const knownBy = (cmd) => {
          return [cmd.name()].concat(cmd.aliases());
        };
        const alreadyUsed = knownBy(command).find(
          (name) => this._findCommand(name)
        );
        if (alreadyUsed) {
          const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
          const newCmd = knownBy(command).join("|");
          throw new Error(
            `cannot add command '${newCmd}' as already have command '${existingCmd}'`
          );
        }
        this.commands.push(command);
      }
      /**
       * Add an option.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addOption(option) {
        this._registerOption(option);
        const oname = option.name();
        const name = option.attributeName();
        if (option.negate) {
          const positiveLongFlag = option.long.replace(/^--no-/, "--");
          if (!this._findOption(positiveLongFlag)) {
            this.setOptionValueWithSource(
              name,
              option.defaultValue === void 0 ? true : option.defaultValue,
              "default"
            );
          }
        } else if (option.defaultValue !== void 0) {
          this.setOptionValueWithSource(name, option.defaultValue, "default");
        }
        const handleOptionValue = (val, invalidValueMessage, valueSource) => {
          if (val == null && option.presetArg !== void 0) {
            val = option.presetArg;
          }
          const oldValue = this.getOptionValue(name);
          if (val !== null && option.parseArg) {
            val = this._callParseArg(option, val, oldValue, invalidValueMessage);
          } else if (val !== null && option.variadic) {
            val = option._concatValue(val, oldValue);
          }
          if (val == null) {
            if (option.negate) {
              val = false;
            } else if (option.isBoolean() || option.optional) {
              val = true;
            } else {
              val = "";
            }
          }
          this.setOptionValueWithSource(name, val, valueSource);
        };
        this.on("option:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "cli");
        });
        if (option.envVar) {
          this.on("optionEnv:" + oname, (val) => {
            const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
            handleOptionValue(val, invalidValueMessage, "env");
          });
        }
        return this;
      }
      /**
       * Internal implementation shared by .option() and .requiredOption()
       *
       * @return {Command} `this` command for chaining
       * @private
       */
      _optionEx(config, flags, description, fn, defaultValue) {
        if (typeof flags === "object" && flags instanceof Option2) {
          throw new Error(
            "To add an Option object use addOption() instead of option() or requiredOption()"
          );
        }
        const option = this.createOption(flags, description);
        option.makeOptionMandatory(!!config.mandatory);
        if (typeof fn === "function") {
          option.default(defaultValue).argParser(fn);
        } else if (fn instanceof RegExp) {
          const regex = fn;
          fn = (val, def) => {
            const m = regex.exec(val);
            return m ? m[0] : def;
          };
          option.default(defaultValue).argParser(fn);
        } else {
          option.default(fn);
        }
        return this.addOption(option);
      }
      /**
       * Define option with `flags`, `description`, and optional argument parsing function or `defaultValue` or both.
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space. A required
       * option-argument is indicated by `<>` and an optional option-argument by `[]`.
       *
       * See the README for more details, and see also addOption() and requiredOption().
       *
       * @example
       * program
       *     .option('-p, --pepper', 'add pepper')
       *     .option('-p, --pizza-type <TYPE>', 'type of pizza') // required option-argument
       *     .option('-c, --cheese [CHEESE]', 'add extra cheese', 'mozzarella') // optional option-argument with default
       *     .option('-t, --tip <VALUE>', 'add tip to purchase cost', parseFloat) // custom parse function
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      option(flags, description, parseArg, defaultValue) {
        return this._optionEx({}, flags, description, parseArg, defaultValue);
      }
      /**
       * Add a required option which must have a value after parsing. This usually means
       * the option must be specified on the command line. (Otherwise the same as .option().)
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space.
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      requiredOption(flags, description, parseArg, defaultValue) {
        return this._optionEx(
          { mandatory: true },
          flags,
          description,
          parseArg,
          defaultValue
        );
      }
      /**
       * Alter parsing of short flags with optional values.
       *
       * @example
       * // for `.option('-f,--flag [value]'):
       * program.combineFlagAndOptionalValue(true);  // `-f80` is treated like `--flag=80`, this is the default behaviour
       * program.combineFlagAndOptionalValue(false) // `-fb` is treated like `-f -b`
       *
       * @param {boolean} [combine] - if `true` or omitted, an optional value can be specified directly after the flag.
       * @return {Command} `this` command for chaining
       */
      combineFlagAndOptionalValue(combine = true) {
        this._combineFlagAndOptionalValue = !!combine;
        return this;
      }
      /**
       * Allow unknown options on the command line.
       *
       * @param {boolean} [allowUnknown] - if `true` or omitted, no error will be thrown for unknown options.
       * @return {Command} `this` command for chaining
       */
      allowUnknownOption(allowUnknown = true) {
        this._allowUnknownOption = !!allowUnknown;
        return this;
      }
      /**
       * Allow excess command-arguments on the command line. Pass false to make excess arguments an error.
       *
       * @param {boolean} [allowExcess] - if `true` or omitted, no error will be thrown for excess arguments.
       * @return {Command} `this` command for chaining
       */
      allowExcessArguments(allowExcess = true) {
        this._allowExcessArguments = !!allowExcess;
        return this;
      }
      /**
       * Enable positional options. Positional means global options are specified before subcommands which lets
       * subcommands reuse the same option names, and also enables subcommands to turn on passThroughOptions.
       * The default behaviour is non-positional and global options may appear anywhere on the command line.
       *
       * @param {boolean} [positional]
       * @return {Command} `this` command for chaining
       */
      enablePositionalOptions(positional = true) {
        this._enablePositionalOptions = !!positional;
        return this;
      }
      /**
       * Pass through options that come after command-arguments rather than treat them as command-options,
       * so actual command-options come before command-arguments. Turning this on for a subcommand requires
       * positional options to have been enabled on the program (parent commands).
       * The default behaviour is non-positional and options may appear before or after command-arguments.
       *
       * @param {boolean} [passThrough] for unknown options.
       * @return {Command} `this` command for chaining
       */
      passThroughOptions(passThrough = true) {
        this._passThroughOptions = !!passThrough;
        this._checkForBrokenPassThrough();
        return this;
      }
      /**
       * @private
       */
      _checkForBrokenPassThrough() {
        if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
          throw new Error(
            `passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`
          );
        }
      }
      /**
       * Whether to store option values as properties on command object,
       * or store separately (specify false). In both cases the option values can be accessed using .opts().
       *
       * @param {boolean} [storeAsProperties=true]
       * @return {Command} `this` command for chaining
       */
      storeOptionsAsProperties(storeAsProperties = true) {
        if (this.options.length) {
          throw new Error("call .storeOptionsAsProperties() before adding options");
        }
        if (Object.keys(this._optionValues).length) {
          throw new Error(
            "call .storeOptionsAsProperties() before setting option values"
          );
        }
        this._storeOptionsAsProperties = !!storeAsProperties;
        return this;
      }
      /**
       * Retrieve option value.
       *
       * @param {string} key
       * @return {object} value
       */
      getOptionValue(key) {
        if (this._storeOptionsAsProperties) {
          return this[key];
        }
        return this._optionValues[key];
      }
      /**
       * Store option value.
       *
       * @param {string} key
       * @param {object} value
       * @return {Command} `this` command for chaining
       */
      setOptionValue(key, value) {
        return this.setOptionValueWithSource(key, value, void 0);
      }
      /**
       * Store option value and where the value came from.
       *
       * @param {string} key
       * @param {object} value
       * @param {string} source - expected values are default/config/env/cli/implied
       * @return {Command} `this` command for chaining
       */
      setOptionValueWithSource(key, value, source) {
        if (this._storeOptionsAsProperties) {
          this[key] = value;
        } else {
          this._optionValues[key] = value;
        }
        this._optionValueSources[key] = source;
        return this;
      }
      /**
       * Get source of option value.
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSource(key) {
        return this._optionValueSources[key];
      }
      /**
       * Get source of option value. See also .optsWithGlobals().
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSourceWithGlobals(key) {
        let source;
        this._getCommandAndAncestors().forEach((cmd) => {
          if (cmd.getOptionValueSource(key) !== void 0) {
            source = cmd.getOptionValueSource(key);
          }
        });
        return source;
      }
      /**
       * Get user arguments from implied or explicit arguments.
       * Side-effects: set _scriptPath if args included script. Used for default program name, and subcommand searches.
       *
       * @private
       */
      _prepareUserArgs(argv, parseOptions) {
        if (argv !== void 0 && !Array.isArray(argv)) {
          throw new Error("first parameter to parse must be array or undefined");
        }
        parseOptions = parseOptions || {};
        if (argv === void 0 && parseOptions.from === void 0) {
          if (process3.versions?.electron) {
            parseOptions.from = "electron";
          }
          const execArgv = process3.execArgv ?? [];
          if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
            parseOptions.from = "eval";
          }
        }
        if (argv === void 0) {
          argv = process3.argv;
        }
        this.rawArgs = argv.slice();
        let userArgs;
        switch (parseOptions.from) {
          case void 0:
          case "node":
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
            break;
          case "electron":
            if (process3.defaultApp) {
              this._scriptPath = argv[1];
              userArgs = argv.slice(2);
            } else {
              userArgs = argv.slice(1);
            }
            break;
          case "user":
            userArgs = argv.slice(0);
            break;
          case "eval":
            userArgs = argv.slice(1);
            break;
          default:
            throw new Error(
              `unexpected parse option { from: '${parseOptions.from}' }`
            );
        }
        if (!this._name && this._scriptPath)
          this.nameFromFilename(this._scriptPath);
        this._name = this._name || "program";
        return userArgs;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Use parseAsync instead of parse if any of your action handlers are async.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * program.parse(); // parse process.argv and auto-detect electron and special node flags
       * program.parse(process.argv); // assume argv[0] is app and argv[1] is script
       * program.parse(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv] - optional, defaults to process.argv
       * @param {object} [parseOptions] - optionally specify style of options with from: node/user/electron
       * @param {string} [parseOptions.from] - where the args are from: 'node', 'user', 'electron'
       * @return {Command} `this` command for chaining
       */
      parse(argv, parseOptions) {
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * await program.parseAsync(); // parse process.argv and auto-detect electron and special node flags
       * await program.parseAsync(process.argv); // assume argv[0] is app and argv[1] is script
       * await program.parseAsync(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv]
       * @param {object} [parseOptions]
       * @param {string} parseOptions.from - where the args are from: 'node', 'user', 'electron'
       * @return {Promise}
       */
      async parseAsync(argv, parseOptions) {
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        await this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Execute a sub-command executable.
       *
       * @private
       */
      _executeSubCommand(subcommand, args) {
        args = args.slice();
        let launchWithNode = false;
        const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
        function findFile(baseDir, baseName) {
          const localBin = path.resolve(baseDir, baseName);
          if (fs.existsSync(localBin)) return localBin;
          if (sourceExt.includes(path.extname(baseName))) return void 0;
          const foundExt = sourceExt.find(
            (ext) => fs.existsSync(`${localBin}${ext}`)
          );
          if (foundExt) return `${localBin}${foundExt}`;
          return void 0;
        }
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
        let executableDir = this._executableDir || "";
        if (this._scriptPath) {
          let resolvedScriptPath;
          try {
            resolvedScriptPath = fs.realpathSync(this._scriptPath);
          } catch (err) {
            resolvedScriptPath = this._scriptPath;
          }
          executableDir = path.resolve(
            path.dirname(resolvedScriptPath),
            executableDir
          );
        }
        if (executableDir) {
          let localFile = findFile(executableDir, executableFile);
          if (!localFile && !subcommand._executableFile && this._scriptPath) {
            const legacyName = path.basename(
              this._scriptPath,
              path.extname(this._scriptPath)
            );
            if (legacyName !== this._name) {
              localFile = findFile(
                executableDir,
                `${legacyName}-${subcommand._name}`
              );
            }
          }
          executableFile = localFile || executableFile;
        }
        launchWithNode = sourceExt.includes(path.extname(executableFile));
        let proc;
        if (process3.platform !== "win32") {
          if (launchWithNode) {
            args.unshift(executableFile);
            args = incrementNodeInspectorPort(process3.execArgv).concat(args);
            proc = childProcess.spawn(process3.argv[0], args, { stdio: "inherit" });
          } else {
            proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
          }
        } else {
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process3.execArgv).concat(args);
          proc = childProcess.spawn(process3.execPath, args, { stdio: "inherit" });
        }
        if (!proc.killed) {
          const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
          signals.forEach((signal) => {
            process3.on(signal, () => {
              if (proc.killed === false && proc.exitCode === null) {
                proc.kill(signal);
              }
            });
          });
        }
        const exitCallback = this._exitCallback;
        proc.on("close", (code) => {
          code = code ?? 1;
          if (!exitCallback) {
            process3.exit(code);
          } else {
            exitCallback(
              new CommanderError2(
                code,
                "commander.executeSubCommandAsync",
                "(close)"
              )
            );
          }
        });
        proc.on("error", (err) => {
          if (err.code === "ENOENT") {
            const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
            const executableMissing = `'${executableFile}' does not exist
 - if '${subcommand._name}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
            throw new Error(executableMissing);
          } else if (err.code === "EACCES") {
            throw new Error(`'${executableFile}' not executable`);
          }
          if (!exitCallback) {
            process3.exit(1);
          } else {
            const wrappedError = new CommanderError2(
              1,
              "commander.executeSubCommandAsync",
              "(error)"
            );
            wrappedError.nestedError = err;
            exitCallback(wrappedError);
          }
        });
        this.runningCommand = proc;
      }
      /**
       * @private
       */
      _dispatchSubcommand(commandName, operands, unknown) {
        const subCommand = this._findCommand(commandName);
        if (!subCommand) this.help({ error: true });
        let promiseChain;
        promiseChain = this._chainOrCallSubCommandHook(
          promiseChain,
          subCommand,
          "preSubcommand"
        );
        promiseChain = this._chainOrCall(promiseChain, () => {
          if (subCommand._executableHandler) {
            this._executeSubCommand(subCommand, operands.concat(unknown));
          } else {
            return subCommand._parseCommand(operands, unknown);
          }
        });
        return promiseChain;
      }
      /**
       * Invoke help directly if possible, or dispatch if necessary.
       * e.g. help foo
       *
       * @private
       */
      _dispatchHelpCommand(subcommandName) {
        if (!subcommandName) {
          this.help();
        }
        const subCommand = this._findCommand(subcommandName);
        if (subCommand && !subCommand._executableHandler) {
          subCommand.help();
        }
        return this._dispatchSubcommand(
          subcommandName,
          [],
          [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]
        );
      }
      /**
       * Check this.args against expected this.registeredArguments.
       *
       * @private
       */
      _checkNumberOfArguments() {
        this.registeredArguments.forEach((arg, i2) => {
          if (arg.required && this.args[i2] == null) {
            this.missingArgument(arg.name());
          }
        });
        if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
          return;
        }
        if (this.args.length > this.registeredArguments.length) {
          this._excessArguments(this.args);
        }
      }
      /**
       * Process this.args using this.registeredArguments and save as this.processedArgs!
       *
       * @private
       */
      _processArguments() {
        const myParseArg = (argument, value, previous) => {
          let parsedValue = value;
          if (value !== null && argument.parseArg) {
            const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
            parsedValue = this._callParseArg(
              argument,
              value,
              previous,
              invalidValueMessage
            );
          }
          return parsedValue;
        };
        this._checkNumberOfArguments();
        const processedArgs = [];
        this.registeredArguments.forEach((declaredArg, index) => {
          let value = declaredArg.defaultValue;
          if (declaredArg.variadic) {
            if (index < this.args.length) {
              value = this.args.slice(index);
              if (declaredArg.parseArg) {
                value = value.reduce((processed, v) => {
                  return myParseArg(declaredArg, v, processed);
                }, declaredArg.defaultValue);
              }
            } else if (value === void 0) {
              value = [];
            }
          } else if (index < this.args.length) {
            value = this.args[index];
            if (declaredArg.parseArg) {
              value = myParseArg(declaredArg, value, declaredArg.defaultValue);
            }
          }
          processedArgs[index] = value;
        });
        this.processedArgs = processedArgs;
      }
      /**
       * Once we have a promise we chain, but call synchronously until then.
       *
       * @param {(Promise|undefined)} promise
       * @param {Function} fn
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCall(promise, fn) {
        if (promise && promise.then && typeof promise.then === "function") {
          return promise.then(() => fn());
        }
        return fn();
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallHooks(promise, event) {
        let result = promise;
        const hooks = [];
        this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
          hookedCommand._lifeCycleHooks[event].forEach((callback) => {
            hooks.push({ hookedCommand, callback });
          });
        });
        if (event === "postAction") {
          hooks.reverse();
        }
        hooks.forEach((hookDetail) => {
          result = this._chainOrCall(result, () => {
            return hookDetail.callback(hookDetail.hookedCommand, this);
          });
        });
        return result;
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {Command} subCommand
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallSubCommandHook(promise, subCommand, event) {
        let result = promise;
        if (this._lifeCycleHooks[event] !== void 0) {
          this._lifeCycleHooks[event].forEach((hook) => {
            result = this._chainOrCall(result, () => {
              return hook(this, subCommand);
            });
          });
        }
        return result;
      }
      /**
       * Process arguments in context of this command.
       * Returns action result, in case it is a promise.
       *
       * @private
       */
      _parseCommand(operands, unknown) {
        const parsed = this.parseOptions(unknown);
        this._parseOptionsEnv();
        this._parseOptionsImplied();
        operands = operands.concat(parsed.operands);
        unknown = parsed.unknown;
        this.args = operands.concat(unknown);
        if (operands && this._findCommand(operands[0])) {
          return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
        }
        if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
          return this._dispatchHelpCommand(operands[1]);
        }
        if (this._defaultCommandName) {
          this._outputHelpIfRequested(unknown);
          return this._dispatchSubcommand(
            this._defaultCommandName,
            operands,
            unknown
          );
        }
        if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
          this.help({ error: true });
        }
        this._outputHelpIfRequested(parsed.unknown);
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        const checkForUnknownOptions = () => {
          if (parsed.unknown.length > 0) {
            this.unknownOption(parsed.unknown[0]);
          }
        };
        const commandEvent = `command:${this.name()}`;
        if (this._actionHandler) {
          checkForUnknownOptions();
          this._processArguments();
          let promiseChain;
          promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
          promiseChain = this._chainOrCall(
            promiseChain,
            () => this._actionHandler(this.processedArgs)
          );
          if (this.parent) {
            promiseChain = this._chainOrCall(promiseChain, () => {
              this.parent.emit(commandEvent, operands, unknown);
            });
          }
          promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
          return promiseChain;
        }
        if (this.parent && this.parent.listenerCount(commandEvent)) {
          checkForUnknownOptions();
          this._processArguments();
          this.parent.emit(commandEvent, operands, unknown);
        } else if (operands.length) {
          if (this._findCommand("*")) {
            return this._dispatchSubcommand("*", operands, unknown);
          }
          if (this.listenerCount("command:*")) {
            this.emit("command:*", operands, unknown);
          } else if (this.commands.length) {
            this.unknownCommand();
          } else {
            checkForUnknownOptions();
            this._processArguments();
          }
        } else if (this.commands.length) {
          checkForUnknownOptions();
          this.help({ error: true });
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      }
      /**
       * Find matching command.
       *
       * @private
       * @return {Command | undefined}
       */
      _findCommand(name) {
        if (!name) return void 0;
        return this.commands.find(
          (cmd) => cmd._name === name || cmd._aliases.includes(name)
        );
      }
      /**
       * Return an option matching `arg` if any.
       *
       * @param {string} arg
       * @return {Option}
       * @package
       */
      _findOption(arg) {
        return this.options.find((option) => option.is(arg));
      }
      /**
       * Display an error message if a mandatory option does not have a value.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForMissingMandatoryOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd.options.forEach((anOption) => {
            if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
              cmd.missingMandatoryOptionValue(anOption);
            }
          });
        });
      }
      /**
       * Display an error message if conflicting options are used together in this.
       *
       * @private
       */
      _checkForConflictingLocalOptions() {
        const definedNonDefaultOptions = this.options.filter((option) => {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === void 0) {
            return false;
          }
          return this.getOptionValueSource(optionKey) !== "default";
        });
        const optionsWithConflicting = definedNonDefaultOptions.filter(
          (option) => option.conflictsWith.length > 0
        );
        optionsWithConflicting.forEach((option) => {
          const conflictingAndDefined = definedNonDefaultOptions.find(
            (defined) => option.conflictsWith.includes(defined.attributeName())
          );
          if (conflictingAndDefined) {
            this._conflictingOption(option, conflictingAndDefined);
          }
        });
      }
      /**
       * Display an error message if conflicting options are used together.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForConflictingOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd._checkForConflictingLocalOptions();
        });
      }
      /**
       * Parse options from `argv` removing known options,
       * and return argv split into operands and unknown arguments.
       *
       * Examples:
       *
       *     argv => operands, unknown
       *     --known kkk op => [op], []
       *     op --known kkk => [op], []
       *     sub --unknown uuu op => [sub], [--unknown uuu op]
       *     sub -- --unknown uuu op => [sub --unknown uuu op], []
       *
       * @param {string[]} argv
       * @return {{operands: string[], unknown: string[]}}
       */
      parseOptions(argv) {
        const operands = [];
        const unknown = [];
        let dest = operands;
        const args = argv.slice();
        function maybeOption(arg) {
          return arg.length > 1 && arg[0] === "-";
        }
        let activeVariadicOption = null;
        while (args.length) {
          const arg = args.shift();
          if (arg === "--") {
            if (dest === unknown) dest.push(arg);
            dest.push(...args);
            break;
          }
          if (activeVariadicOption && !maybeOption(arg)) {
            this.emit(`option:${activeVariadicOption.name()}`, arg);
            continue;
          }
          activeVariadicOption = null;
          if (maybeOption(arg)) {
            const option = this._findOption(arg);
            if (option) {
              if (option.required) {
                const value = args.shift();
                if (value === void 0) this.optionMissingArgument(option);
                this.emit(`option:${option.name()}`, value);
              } else if (option.optional) {
                let value = null;
                if (args.length > 0 && !maybeOption(args[0])) {
                  value = args.shift();
                }
                this.emit(`option:${option.name()}`, value);
              } else {
                this.emit(`option:${option.name()}`);
              }
              activeVariadicOption = option.variadic ? option : null;
              continue;
            }
          }
          if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
            const option = this._findOption(`-${arg[1]}`);
            if (option) {
              if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                this.emit(`option:${option.name()}`, arg.slice(2));
              } else {
                this.emit(`option:${option.name()}`);
                args.unshift(`-${arg.slice(2)}`);
              }
              continue;
            }
          }
          if (/^--[^=]+=/.test(arg)) {
            const index = arg.indexOf("=");
            const option = this._findOption(arg.slice(0, index));
            if (option && (option.required || option.optional)) {
              this.emit(`option:${option.name()}`, arg.slice(index + 1));
              continue;
            }
          }
          if (maybeOption(arg)) {
            dest = unknown;
          }
          if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
            if (this._findCommand(arg)) {
              operands.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
              operands.push(arg);
              if (args.length > 0) operands.push(...args);
              break;
            } else if (this._defaultCommandName) {
              unknown.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            }
          }
          if (this._passThroughOptions) {
            dest.push(arg);
            if (args.length > 0) dest.push(...args);
            break;
          }
          dest.push(arg);
        }
        return { operands, unknown };
      }
      /**
       * Return an object containing local option values as key-value pairs.
       *
       * @return {object}
       */
      opts() {
        if (this._storeOptionsAsProperties) {
          const result = {};
          const len = this.options.length;
          for (let i2 = 0; i2 < len; i2++) {
            const key = this.options[i2].attributeName();
            result[key] = key === this._versionOptionName ? this._version : this[key];
          }
          return result;
        }
        return this._optionValues;
      }
      /**
       * Return an object containing merged local and global option values as key-value pairs.
       *
       * @return {object}
       */
      optsWithGlobals() {
        return this._getCommandAndAncestors().reduce(
          (combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()),
          {}
        );
      }
      /**
       * Display error message and exit (or call exitOverride).
       *
       * @param {string} message
       * @param {object} [errorOptions]
       * @param {string} [errorOptions.code] - an id string representing the error
       * @param {number} [errorOptions.exitCode] - used with process.exit
       */
      error(message, errorOptions) {
        this._outputConfiguration.outputError(
          `${message}
`,
          this._outputConfiguration.writeErr
        );
        if (typeof this._showHelpAfterError === "string") {
          this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
        } else if (this._showHelpAfterError) {
          this._outputConfiguration.writeErr("\n");
          this.outputHelp({ error: true });
        }
        const config = errorOptions || {};
        const exitCode2 = config.exitCode || 1;
        const code = config.code || "commander.error";
        this._exit(exitCode2, code, message);
      }
      /**
       * Apply any option related environment variables, if option does
       * not have a value from cli or client code.
       *
       * @private
       */
      _parseOptionsEnv() {
        this.options.forEach((option) => {
          if (option.envVar && option.envVar in process3.env) {
            const optionKey = option.attributeName();
            if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(
              this.getOptionValueSource(optionKey)
            )) {
              if (option.required || option.optional) {
                this.emit(`optionEnv:${option.name()}`, process3.env[option.envVar]);
              } else {
                this.emit(`optionEnv:${option.name()}`);
              }
            }
          }
        });
      }
      /**
       * Apply any implied option values, if option is undefined or default value.
       *
       * @private
       */
      _parseOptionsImplied() {
        const dualHelper = new DualOptions(this.options);
        const hasCustomOptionValue = (optionKey) => {
          return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
        };
        this.options.filter(
          (option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(
            this.getOptionValue(option.attributeName()),
            option
          )
        ).forEach((option) => {
          Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
            this.setOptionValueWithSource(
              impliedKey,
              option.implied[impliedKey],
              "implied"
            );
          });
        });
      }
      /**
       * Argument `name` is missing.
       *
       * @param {string} name
       * @private
       */
      missingArgument(name) {
        const message = `error: missing required argument '${name}'`;
        this.error(message, { code: "commander.missingArgument" });
      }
      /**
       * `Option` is missing an argument.
       *
       * @param {Option} option
       * @private
       */
      optionMissingArgument(option) {
        const message = `error: option '${option.flags}' argument missing`;
        this.error(message, { code: "commander.optionMissingArgument" });
      }
      /**
       * `Option` does not have a value, and is a mandatory option.
       *
       * @param {Option} option
       * @private
       */
      missingMandatoryOptionValue(option) {
        const message = `error: required option '${option.flags}' not specified`;
        this.error(message, { code: "commander.missingMandatoryOptionValue" });
      }
      /**
       * `Option` conflicts with another option.
       *
       * @param {Option} option
       * @param {Option} conflictingOption
       * @private
       */
      _conflictingOption(option, conflictingOption) {
        const findBestOptionFromValue = (option2) => {
          const optionKey = option2.attributeName();
          const optionValue = this.getOptionValue(optionKey);
          const negativeOption = this.options.find(
            (target) => target.negate && optionKey === target.attributeName()
          );
          const positiveOption = this.options.find(
            (target) => !target.negate && optionKey === target.attributeName()
          );
          if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
            return negativeOption;
          }
          return positiveOption || option2;
        };
        const getErrorMessage2 = (option2) => {
          const bestOption = findBestOptionFromValue(option2);
          const optionKey = bestOption.attributeName();
          const source = this.getOptionValueSource(optionKey);
          if (source === "env") {
            return `environment variable '${bestOption.envVar}'`;
          }
          return `option '${bestOption.flags}'`;
        };
        const message = `error: ${getErrorMessage2(option)} cannot be used with ${getErrorMessage2(conflictingOption)}`;
        this.error(message, { code: "commander.conflictingOption" });
      }
      /**
       * Unknown option `flag`.
       *
       * @param {string} flag
       * @private
       */
      unknownOption(flag) {
        if (this._allowUnknownOption) return;
        let suggestion = "";
        if (flag.startsWith("--") && this._showSuggestionAfterError) {
          let candidateFlags = [];
          let command = this;
          do {
            const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
            candidateFlags = candidateFlags.concat(moreFlags);
            command = command.parent;
          } while (command && !command._enablePositionalOptions);
          suggestion = suggestSimilar(flag, candidateFlags);
        }
        const message = `error: unknown option '${flag}'${suggestion}`;
        this.error(message, { code: "commander.unknownOption" });
      }
      /**
       * Excess arguments, more than expected.
       *
       * @param {string[]} receivedArgs
       * @private
       */
      _excessArguments(receivedArgs) {
        if (this._allowExcessArguments) return;
        const expected = this.registeredArguments.length;
        const s = expected === 1 ? "" : "s";
        const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
        const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
        this.error(message, { code: "commander.excessArguments" });
      }
      /**
       * Unknown command.
       *
       * @private
       */
      unknownCommand() {
        const unknownName = this.args[0];
        let suggestion = "";
        if (this._showSuggestionAfterError) {
          const candidateNames = [];
          this.createHelp().visibleCommands(this).forEach((command) => {
            candidateNames.push(command.name());
            if (command.alias()) candidateNames.push(command.alias());
          });
          suggestion = suggestSimilar(unknownName, candidateNames);
        }
        const message = `error: unknown command '${unknownName}'${suggestion}`;
        this.error(message, { code: "commander.unknownCommand" });
      }
      /**
       * Get or set the program version.
       *
       * This method auto-registers the "-V, --version" option which will print the version number.
       *
       * You can optionally supply the flags and description to override the defaults.
       *
       * @param {string} [str]
       * @param {string} [flags]
       * @param {string} [description]
       * @return {(this | string | undefined)} `this` command for chaining, or version string if no arguments
       */
      version(str2, flags, description) {
        if (str2 === void 0) return this._version;
        this._version = str2;
        flags = flags || "-V, --version";
        description = description || "output the version number";
        const versionOption = this.createOption(flags, description);
        this._versionOptionName = versionOption.attributeName();
        this._registerOption(versionOption);
        this.on("option:" + versionOption.name(), () => {
          this._outputConfiguration.writeOut(`${str2}
`);
          this._exit(0, "commander.version", str2);
        });
        return this;
      }
      /**
       * Set the description.
       *
       * @param {string} [str]
       * @param {object} [argsDescription]
       * @return {(string|Command)}
       */
      description(str2, argsDescription) {
        if (str2 === void 0 && argsDescription === void 0)
          return this._description;
        this._description = str2;
        if (argsDescription) {
          this._argsDescription = argsDescription;
        }
        return this;
      }
      /**
       * Set the summary. Used when listed as subcommand of parent.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      summary(str2) {
        if (str2 === void 0) return this._summary;
        this._summary = str2;
        return this;
      }
      /**
       * Set an alias for the command.
       *
       * You may call more than once to add multiple aliases. Only the first alias is shown in the auto-generated help.
       *
       * @param {string} [alias]
       * @return {(string|Command)}
       */
      alias(alias) {
        if (alias === void 0) return this._aliases[0];
        let command = this;
        if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
          command = this.commands[this.commands.length - 1];
        }
        if (alias === command._name)
          throw new Error("Command alias can't be the same as its name");
        const matchingCommand = this.parent?._findCommand(alias);
        if (matchingCommand) {
          const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
          throw new Error(
            `cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`
          );
        }
        command._aliases.push(alias);
        return this;
      }
      /**
       * Set aliases for the command.
       *
       * Only the first alias is shown in the auto-generated help.
       *
       * @param {string[]} [aliases]
       * @return {(string[]|Command)}
       */
      aliases(aliases) {
        if (aliases === void 0) return this._aliases;
        aliases.forEach((alias) => this.alias(alias));
        return this;
      }
      /**
       * Set / get the command usage `str`.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      usage(str2) {
        if (str2 === void 0) {
          if (this._usage) return this._usage;
          const args = this.registeredArguments.map((arg) => {
            return humanReadableArgName(arg);
          });
          return [].concat(
            this.options.length || this._helpOption !== null ? "[options]" : [],
            this.commands.length ? "[command]" : [],
            this.registeredArguments.length ? args : []
          ).join(" ");
        }
        this._usage = str2;
        return this;
      }
      /**
       * Get or set the name of the command.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      name(str2) {
        if (str2 === void 0) return this._name;
        this._name = str2;
        return this;
      }
      /**
       * Set the name of the command from script filename, such as process.argv[1],
       * or require.main.filename, or __filename.
       *
       * (Used internally and public although not documented in README.)
       *
       * @example
       * program.nameFromFilename(require.main.filename);
       *
       * @param {string} filename
       * @return {Command}
       */
      nameFromFilename(filename) {
        this._name = path.basename(filename, path.extname(filename));
        return this;
      }
      /**
       * Get or set the directory for searching for executable subcommands of this command.
       *
       * @example
       * program.executableDir(__dirname);
       * // or
       * program.executableDir('subcommands');
       *
       * @param {string} [path]
       * @return {(string|null|Command)}
       */
      executableDir(path2) {
        if (path2 === void 0) return this._executableDir;
        this._executableDir = path2;
        return this;
      }
      /**
       * Return program help documentation.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to wrap for stderr instead of stdout
       * @return {string}
       */
      helpInformation(contextOptions) {
        const helper = this.createHelp();
        if (helper.helpWidth === void 0) {
          helper.helpWidth = contextOptions && contextOptions.error ? this._outputConfiguration.getErrHelpWidth() : this._outputConfiguration.getOutHelpWidth();
        }
        return helper.formatHelp(this, helper);
      }
      /**
       * @private
       */
      _getHelpContext(contextOptions) {
        contextOptions = contextOptions || {};
        const context = { error: !!contextOptions.error };
        let write;
        if (context.error) {
          write = (arg) => this._outputConfiguration.writeErr(arg);
        } else {
          write = (arg) => this._outputConfiguration.writeOut(arg);
        }
        context.write = contextOptions.write || write;
        context.command = this;
        return context;
      }
      /**
       * Output help information for this command.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean } | Function} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      outputHelp(contextOptions) {
        let deprecatedCallback;
        if (typeof contextOptions === "function") {
          deprecatedCallback = contextOptions;
          contextOptions = void 0;
        }
        const context = this._getHelpContext(contextOptions);
        this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", context));
        this.emit("beforeHelp", context);
        let helpInformation = this.helpInformation(context);
        if (deprecatedCallback) {
          helpInformation = deprecatedCallback(helpInformation);
          if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
            throw new Error("outputHelp callback must return a string or a Buffer");
          }
        }
        context.write(helpInformation);
        if (this._getHelpOption()?.long) {
          this.emit(this._getHelpOption().long);
        }
        this.emit("afterHelp", context);
        this._getCommandAndAncestors().forEach(
          (command) => command.emit("afterAllHelp", context)
        );
      }
      /**
       * You can pass in flags and a description to customise the built-in help option.
       * Pass in false to disable the built-in help option.
       *
       * @example
       * program.helpOption('-?, --help' 'show help'); // customise
       * program.helpOption(false); // disable
       *
       * @param {(string | boolean)} flags
       * @param {string} [description]
       * @return {Command} `this` command for chaining
       */
      helpOption(flags, description) {
        if (typeof flags === "boolean") {
          if (flags) {
            this._helpOption = this._helpOption ?? void 0;
          } else {
            this._helpOption = null;
          }
          return this;
        }
        flags = flags ?? "-h, --help";
        description = description ?? "display help for command";
        this._helpOption = this.createOption(flags, description);
        return this;
      }
      /**
       * Lazy create help option.
       * Returns null if has been disabled with .helpOption(false).
       *
       * @returns {(Option | null)} the help option
       * @package
       */
      _getHelpOption() {
        if (this._helpOption === void 0) {
          this.helpOption(void 0, void 0);
        }
        return this._helpOption;
      }
      /**
       * Supply your own option to use for the built-in help option.
       * This is an alternative to using helpOption() to customise the flags and description etc.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addHelpOption(option) {
        this._helpOption = option;
        return this;
      }
      /**
       * Output help information and exit.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      help(contextOptions) {
        this.outputHelp(contextOptions);
        let exitCode2 = process3.exitCode || 0;
        if (exitCode2 === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
          exitCode2 = 1;
        }
        this._exit(exitCode2, "commander.help", "(outputHelp)");
      }
      /**
       * Add additional text to be displayed with the built-in help.
       *
       * Position is 'before' or 'after' to affect just this command,
       * and 'beforeAll' or 'afterAll' to affect this command and all its subcommands.
       *
       * @param {string} position - before or after built-in help
       * @param {(string | Function)} text - string to add, or a function returning a string
       * @return {Command} `this` command for chaining
       */
      addHelpText(position, text2) {
        const allowedValues = ["beforeAll", "before", "after", "afterAll"];
        if (!allowedValues.includes(position)) {
          throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        const helpEvent = `${position}Help`;
        this.on(helpEvent, (context) => {
          let helpStr;
          if (typeof text2 === "function") {
            helpStr = text2({ error: context.error, command: context.command });
          } else {
            helpStr = text2;
          }
          if (helpStr) {
            context.write(`${helpStr}
`);
          }
        });
        return this;
      }
      /**
       * Output help information if help flags specified
       *
       * @param {Array} args - array of options to search for help flags
       * @private
       */
      _outputHelpIfRequested(args) {
        const helpOption = this._getHelpOption();
        const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
        if (helpRequested) {
          this.outputHelp();
          this._exit(0, "commander.helpDisplayed", "(outputHelp)");
        }
      }
    };
    function incrementNodeInspectorPort(args) {
      return args.map((arg) => {
        if (!arg.startsWith("--inspect")) {
          return arg;
        }
        let debugOption;
        let debugHost = "127.0.0.1";
        let debugPort = "9229";
        let match;
        if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
          debugOption = match[1];
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
          debugOption = match[1];
          if (/^\d+$/.test(match[3])) {
            debugPort = match[3];
          } else {
            debugHost = match[3];
          }
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
          debugOption = match[1];
          debugHost = match[3];
          debugPort = match[4];
        }
        if (debugOption && debugPort !== "0") {
          return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
        }
        return arg;
      });
    }
    exports.Command = Command2;
  }
});

// node_modules/commander/index.js
var require_commander = __commonJS({
  "node_modules/commander/index.js"(exports) {
    var { Argument: Argument2 } = require_argument();
    var { Command: Command2 } = require_command();
    var { CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2 } = require_option();
    exports.program = new Command2();
    exports.createCommand = (name) => new Command2(name);
    exports.createOption = (flags, description) => new Option2(flags, description);
    exports.createArgument = (name, description) => new Argument2(name, description);
    exports.Command = Command2;
    exports.Option = Option2;
    exports.Argument = Argument2;
    exports.Help = Help2;
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
    exports.InvalidOptionArgumentError = InvalidArgumentError2;
  }
});

// node_modules/zod/v3/helpers/util.js
var util, objectUtil, ZodParsedType, getParsedType;
var init_util = __esm({
  "node_modules/zod/v3/helpers/util.js"() {
    (function(util2) {
      util2.assertEqual = (_2) => {
      };
      function assertIs(_arg) {
      }
      util2.assertIs = assertIs;
      function assertNever(_x) {
        throw new Error();
      }
      util2.assertNever = assertNever;
      util2.arrayToEnum = (items) => {
        const obj = {};
        for (const item of items) {
          obj[item] = item;
        }
        return obj;
      };
      util2.getValidEnumValues = (obj) => {
        const validKeys = util2.objectKeys(obj).filter((k2) => typeof obj[obj[k2]] !== "number");
        const filtered = {};
        for (const k2 of validKeys) {
          filtered[k2] = obj[k2];
        }
        return util2.objectValues(filtered);
      };
      util2.objectValues = (obj) => {
        return util2.objectKeys(obj).map(function(e) {
          return obj[e];
        });
      };
      util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
        const keys = [];
        for (const key in object) {
          if (Object.prototype.hasOwnProperty.call(object, key)) {
            keys.push(key);
          }
        }
        return keys;
      };
      util2.find = (arr4, checker) => {
        for (const item of arr4) {
          if (checker(item))
            return item;
        }
        return void 0;
      };
      util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
      function joinValues(array, separator = " | ") {
        return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
      }
      util2.joinValues = joinValues;
      util2.jsonStringifyReplacer = (_2, value) => {
        if (typeof value === "bigint") {
          return value.toString();
        }
        return value;
      };
    })(util || (util = {}));
    (function(objectUtil2) {
      objectUtil2.mergeShapes = (first2, second) => {
        return {
          ...first2,
          ...second
          // second overwrites first
        };
      };
    })(objectUtil || (objectUtil = {}));
    ZodParsedType = util.arrayToEnum([
      "string",
      "nan",
      "number",
      "integer",
      "float",
      "boolean",
      "date",
      "bigint",
      "symbol",
      "function",
      "undefined",
      "null",
      "array",
      "object",
      "unknown",
      "promise",
      "void",
      "never",
      "map",
      "set"
    ]);
    getParsedType = (data) => {
      const t2 = typeof data;
      switch (t2) {
        case "undefined":
          return ZodParsedType.undefined;
        case "string":
          return ZodParsedType.string;
        case "number":
          return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
        case "boolean":
          return ZodParsedType.boolean;
        case "function":
          return ZodParsedType.function;
        case "bigint":
          return ZodParsedType.bigint;
        case "symbol":
          return ZodParsedType.symbol;
        case "object":
          if (Array.isArray(data)) {
            return ZodParsedType.array;
          }
          if (data === null) {
            return ZodParsedType.null;
          }
          if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
            return ZodParsedType.promise;
          }
          if (typeof Map !== "undefined" && data instanceof Map) {
            return ZodParsedType.map;
          }
          if (typeof Set !== "undefined" && data instanceof Set) {
            return ZodParsedType.set;
          }
          if (typeof Date !== "undefined" && data instanceof Date) {
            return ZodParsedType.date;
          }
          return ZodParsedType.object;
        default:
          return ZodParsedType.unknown;
      }
    };
  }
});

// node_modules/zod/v3/ZodError.js
var ZodIssueCode, quotelessJson, ZodError;
var init_ZodError = __esm({
  "node_modules/zod/v3/ZodError.js"() {
    init_util();
    ZodIssueCode = util.arrayToEnum([
      "invalid_type",
      "invalid_literal",
      "custom",
      "invalid_union",
      "invalid_union_discriminator",
      "invalid_enum_value",
      "unrecognized_keys",
      "invalid_arguments",
      "invalid_return_type",
      "invalid_date",
      "invalid_string",
      "too_small",
      "too_big",
      "invalid_intersection_types",
      "not_multiple_of",
      "not_finite"
    ]);
    quotelessJson = (obj) => {
      const json = JSON.stringify(obj, null, 2);
      return json.replace(/"([^"]+)":/g, "$1:");
    };
    ZodError = class _ZodError extends Error {
      get errors() {
        return this.issues;
      }
      constructor(issues) {
        super();
        this.issues = [];
        this.addIssue = (sub) => {
          this.issues = [...this.issues, sub];
        };
        this.addIssues = (subs = []) => {
          this.issues = [...this.issues, ...subs];
        };
        const actualProto = new.target.prototype;
        if (Object.setPrototypeOf) {
          Object.setPrototypeOf(this, actualProto);
        } else {
          this.__proto__ = actualProto;
        }
        this.name = "ZodError";
        this.issues = issues;
      }
      format(_mapper) {
        const mapper = _mapper || function(issue) {
          return issue.message;
        };
        const fieldErrors = { _errors: [] };
        const processError = (error) => {
          for (const issue of error.issues) {
            if (issue.code === "invalid_union") {
              issue.unionErrors.map(processError);
            } else if (issue.code === "invalid_return_type") {
              processError(issue.returnTypeError);
            } else if (issue.code === "invalid_arguments") {
              processError(issue.argumentsError);
            } else if (issue.path.length === 0) {
              fieldErrors._errors.push(mapper(issue));
            } else {
              let curr = fieldErrors;
              let i2 = 0;
              while (i2 < issue.path.length) {
                const el = issue.path[i2];
                const terminal = i2 === issue.path.length - 1;
                if (!terminal) {
                  curr[el] = curr[el] || { _errors: [] };
                } else {
                  curr[el] = curr[el] || { _errors: [] };
                  curr[el]._errors.push(mapper(issue));
                }
                curr = curr[el];
                i2++;
              }
            }
          }
        };
        processError(this);
        return fieldErrors;
      }
      static assert(value) {
        if (!(value instanceof _ZodError)) {
          throw new Error(`Not a ZodError: ${value}`);
        }
      }
      toString() {
        return this.message;
      }
      get message() {
        return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
      }
      get isEmpty() {
        return this.issues.length === 0;
      }
      flatten(mapper = (issue) => issue.message) {
        const fieldErrors = {};
        const formErrors = [];
        for (const sub of this.issues) {
          if (sub.path.length > 0) {
            const firstEl = sub.path[0];
            fieldErrors[firstEl] = fieldErrors[firstEl] || [];
            fieldErrors[firstEl].push(mapper(sub));
          } else {
            formErrors.push(mapper(sub));
          }
        }
        return { formErrors, fieldErrors };
      }
      get formErrors() {
        return this.flatten();
      }
    };
    ZodError.create = (issues) => {
      const error = new ZodError(issues);
      return error;
    };
  }
});

// node_modules/zod/v3/locales/en.js
var errorMap, en_default;
var init_en = __esm({
  "node_modules/zod/v3/locales/en.js"() {
    init_ZodError();
    init_util();
    errorMap = (issue, _ctx) => {
      let message;
      switch (issue.code) {
        case ZodIssueCode.invalid_type:
          if (issue.received === ZodParsedType.undefined) {
            message = "Required";
          } else {
            message = `Expected ${issue.expected}, received ${issue.received}`;
          }
          break;
        case ZodIssueCode.invalid_literal:
          message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
          break;
        case ZodIssueCode.unrecognized_keys:
          message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
          break;
        case ZodIssueCode.invalid_union:
          message = `Invalid input`;
          break;
        case ZodIssueCode.invalid_union_discriminator:
          message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
          break;
        case ZodIssueCode.invalid_enum_value:
          message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
          break;
        case ZodIssueCode.invalid_arguments:
          message = `Invalid function arguments`;
          break;
        case ZodIssueCode.invalid_return_type:
          message = `Invalid function return type`;
          break;
        case ZodIssueCode.invalid_date:
          message = `Invalid date`;
          break;
        case ZodIssueCode.invalid_string:
          if (typeof issue.validation === "object") {
            if ("includes" in issue.validation) {
              message = `Invalid input: must include "${issue.validation.includes}"`;
              if (typeof issue.validation.position === "number") {
                message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
              }
            } else if ("startsWith" in issue.validation) {
              message = `Invalid input: must start with "${issue.validation.startsWith}"`;
            } else if ("endsWith" in issue.validation) {
              message = `Invalid input: must end with "${issue.validation.endsWith}"`;
            } else {
              util.assertNever(issue.validation);
            }
          } else if (issue.validation !== "regex") {
            message = `Invalid ${issue.validation}`;
          } else {
            message = "Invalid";
          }
          break;
        case ZodIssueCode.too_small:
          if (issue.type === "array")
            message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
          else if (issue.type === "string")
            message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
          else if (issue.type === "number")
            message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
          else if (issue.type === "bigint")
            message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
          else if (issue.type === "date")
            message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
          else
            message = "Invalid input";
          break;
        case ZodIssueCode.too_big:
          if (issue.type === "array")
            message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
          else if (issue.type === "string")
            message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
          else if (issue.type === "number")
            message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
          else if (issue.type === "bigint")
            message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
          else if (issue.type === "date")
            message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
          else
            message = "Invalid input";
          break;
        case ZodIssueCode.custom:
          message = `Invalid input`;
          break;
        case ZodIssueCode.invalid_intersection_types:
          message = `Intersection results could not be merged`;
          break;
        case ZodIssueCode.not_multiple_of:
          message = `Number must be a multiple of ${issue.multipleOf}`;
          break;
        case ZodIssueCode.not_finite:
          message = "Number must be finite";
          break;
        default:
          message = _ctx.defaultError;
          util.assertNever(issue);
      }
      return { message };
    };
    en_default = errorMap;
  }
});

// node_modules/zod/v3/errors.js
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}
var overrideErrorMap;
var init_errors = __esm({
  "node_modules/zod/v3/errors.js"() {
    init_en();
    overrideErrorMap = en_default;
  }
});

// node_modules/zod/v3/helpers/parseUtil.js
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x2) => !!x2)
  });
  ctx.common.issues.push(issue);
}
var makeIssue, EMPTY_PATH, ParseStatus, INVALID, DIRTY, OK, isAborted, isDirty, isValid, isAsync;
var init_parseUtil = __esm({
  "node_modules/zod/v3/helpers/parseUtil.js"() {
    init_errors();
    init_en();
    makeIssue = (params) => {
      const { data, path, errorMaps, issueData } = params;
      const fullPath = [...path, ...issueData.path || []];
      const fullIssue = {
        ...issueData,
        path: fullPath
      };
      if (issueData.message !== void 0) {
        return {
          ...issueData,
          path: fullPath,
          message: issueData.message
        };
      }
      let errorMessage = "";
      const maps = errorMaps.filter((m) => !!m).slice().reverse();
      for (const map of maps) {
        errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
      }
      return {
        ...issueData,
        path: fullPath,
        message: errorMessage
      };
    };
    EMPTY_PATH = [];
    ParseStatus = class _ParseStatus {
      constructor() {
        this.value = "valid";
      }
      dirty() {
        if (this.value === "valid")
          this.value = "dirty";
      }
      abort() {
        if (this.value !== "aborted")
          this.value = "aborted";
      }
      static mergeArray(status, results) {
        const arrayValue = [];
        for (const s of results) {
          if (s.status === "aborted")
            return INVALID;
          if (s.status === "dirty")
            status.dirty();
          arrayValue.push(s.value);
        }
        return { status: status.value, value: arrayValue };
      }
      static async mergeObjectAsync(status, pairs) {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          syncPairs.push({
            key,
            value
          });
        }
        return _ParseStatus.mergeObjectSync(status, syncPairs);
      }
      static mergeObjectSync(status, pairs) {
        const finalObject = {};
        for (const pair of pairs) {
          const { key, value } = pair;
          if (key.status === "aborted")
            return INVALID;
          if (value.status === "aborted")
            return INVALID;
          if (key.status === "dirty")
            status.dirty();
          if (value.status === "dirty")
            status.dirty();
          if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
            finalObject[key.value] = value.value;
          }
        }
        return { status: status.value, value: finalObject };
      }
    };
    INVALID = Object.freeze({
      status: "aborted"
    });
    DIRTY = (value) => ({ status: "dirty", value });
    OK = (value) => ({ status: "valid", value });
    isAborted = (x2) => x2.status === "aborted";
    isDirty = (x2) => x2.status === "dirty";
    isValid = (x2) => x2.status === "valid";
    isAsync = (x2) => typeof Promise !== "undefined" && x2 instanceof Promise;
  }
});

// node_modules/zod/v3/helpers/typeAliases.js
var init_typeAliases = __esm({
  "node_modules/zod/v3/helpers/typeAliases.js"() {
  }
});

// node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
var init_errorUtil = __esm({
  "node_modules/zod/v3/helpers/errorUtil.js"() {
    (function(errorUtil2) {
      errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
      errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
    })(errorUtil || (errorUtil = {}));
  }
});

// node_modules/zod/v3/types.js
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
function timeRegexSource(args) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
  } else if (args.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
  return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
  let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
  const opts = [];
  opts.push(args.local ? `Z?` : `Z`);
  if (args.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
  if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version) {
  if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
function deepPartialify(schema) {
  if (schema instanceof ZodObject) {
    const newShape = {};
    for (const key in schema.shape) {
      const fieldSchema = schema.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema._def,
      shape: () => newShape
    });
  } else if (schema instanceof ZodArray) {
    return new ZodArray({
      ...schema._def,
      type: deepPartialify(schema.element)
    });
  } else if (schema instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodTuple) {
    return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
  } else {
    return schema;
  }
}
function mergeValues(a, b2) {
  const aType = getParsedType(a);
  const bType = getParsedType(b2);
  if (a === b2) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b2);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b2 };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b2[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b2.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b2[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b2) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
function cleanParams(params, data) {
  const p2 = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p22 = typeof p2 === "string" ? { message: p2 } : p2;
  return p22;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r2 = check(data);
      if (r2 instanceof Promise) {
        return r2.then((r3) => {
          if (!r3) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r2) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var ParseInputLazyPath, handleResult, ZodType, cuidRegex, cuid2Regex, ulidRegex, uuidRegex, nanoidRegex, jwtRegex, durationRegex, emailRegex, _emojiRegex, emojiRegex, ipv4Regex, ipv4CidrRegex, ipv6Regex, ipv6CidrRegex, base64Regex, base64urlRegex, dateRegexSource, dateRegex, ZodString, ZodNumber, ZodBigInt, ZodBoolean, ZodDate, ZodSymbol, ZodUndefined, ZodNull, ZodAny, ZodUnknown, ZodNever, ZodVoid, ZodArray, ZodObject, ZodUnion, getDiscriminator, ZodDiscriminatedUnion, ZodIntersection, ZodTuple, ZodRecord, ZodMap, ZodSet, ZodFunction, ZodLazy, ZodLiteral, ZodEnum, ZodNativeEnum, ZodPromise, ZodEffects, ZodOptional, ZodNullable, ZodDefault, ZodCatch, ZodNaN, BRAND, ZodBranded, ZodPipeline, ZodReadonly, late, ZodFirstPartyTypeKind, instanceOfType, stringType, numberType, nanType, bigIntType, booleanType, dateType, symbolType, undefinedType, nullType, anyType, unknownType, neverType, voidType, arrayType, objectType, strictObjectType, unionType, discriminatedUnionType, intersectionType, tupleType, recordType, mapType, setType, functionType, lazyType, literalType, enumType, nativeEnumType, promiseType, effectsType, optionalType, nullableType, preprocessType, pipelineType, ostring, onumber, oboolean, coerce, NEVER;
var init_types = __esm({
  "node_modules/zod/v3/types.js"() {
    init_ZodError();
    init_errors();
    init_errorUtil();
    init_parseUtil();
    init_util();
    ParseInputLazyPath = class {
      constructor(parent, value, path, key) {
        this._cachedPath = [];
        this.parent = parent;
        this.data = value;
        this._path = path;
        this._key = key;
      }
      get path() {
        if (!this._cachedPath.length) {
          if (Array.isArray(this._key)) {
            this._cachedPath.push(...this._path, ...this._key);
          } else {
            this._cachedPath.push(...this._path, this._key);
          }
        }
        return this._cachedPath;
      }
    };
    handleResult = (ctx, result) => {
      if (isValid(result)) {
        return { success: true, data: result.value };
      } else {
        if (!ctx.common.issues.length) {
          throw new Error("Validation failed but no issues detected.");
        }
        return {
          success: false,
          get error() {
            if (this._error)
              return this._error;
            const error = new ZodError(ctx.common.issues);
            this._error = error;
            return this._error;
          }
        };
      }
    };
    ZodType = class {
      get description() {
        return this._def.description;
      }
      _getType(input) {
        return getParsedType(input.data);
      }
      _getOrReturnCtx(input, ctx) {
        return ctx || {
          common: input.parent.common,
          data: input.data,
          parsedType: getParsedType(input.data),
          schemaErrorMap: this._def.errorMap,
          path: input.path,
          parent: input.parent
        };
      }
      _processInputParams(input) {
        return {
          status: new ParseStatus(),
          ctx: {
            common: input.parent.common,
            data: input.data,
            parsedType: getParsedType(input.data),
            schemaErrorMap: this._def.errorMap,
            path: input.path,
            parent: input.parent
          }
        };
      }
      _parseSync(input) {
        const result = this._parse(input);
        if (isAsync(result)) {
          throw new Error("Synchronous parse encountered promise.");
        }
        return result;
      }
      _parseAsync(input) {
        const result = this._parse(input);
        return Promise.resolve(result);
      }
      parse(data, params) {
        const result = this.safeParse(data, params);
        if (result.success)
          return result.data;
        throw result.error;
      }
      safeParse(data, params) {
        const ctx = {
          common: {
            issues: [],
            async: params?.async ?? false,
            contextualErrorMap: params?.errorMap
          },
          path: params?.path || [],
          schemaErrorMap: this._def.errorMap,
          parent: null,
          data,
          parsedType: getParsedType(data)
        };
        const result = this._parseSync({ data, path: ctx.path, parent: ctx });
        return handleResult(ctx, result);
      }
      "~validate"(data) {
        const ctx = {
          common: {
            issues: [],
            async: !!this["~standard"].async
          },
          path: [],
          schemaErrorMap: this._def.errorMap,
          parent: null,
          data,
          parsedType: getParsedType(data)
        };
        if (!this["~standard"].async) {
          try {
            const result = this._parseSync({ data, path: [], parent: ctx });
            return isValid(result) ? {
              value: result.value
            } : {
              issues: ctx.common.issues
            };
          } catch (err) {
            if (err?.message?.toLowerCase()?.includes("encountered")) {
              this["~standard"].async = true;
            }
            ctx.common = {
              issues: [],
              async: true
            };
          }
        }
        return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        });
      }
      async parseAsync(data, params) {
        const result = await this.safeParseAsync(data, params);
        if (result.success)
          return result.data;
        throw result.error;
      }
      async safeParseAsync(data, params) {
        const ctx = {
          common: {
            issues: [],
            contextualErrorMap: params?.errorMap,
            async: true
          },
          path: params?.path || [],
          schemaErrorMap: this._def.errorMap,
          parent: null,
          data,
          parsedType: getParsedType(data)
        };
        const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
        const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
        return handleResult(ctx, result);
      }
      refine(check, message) {
        const getIssueProperties = (val) => {
          if (typeof message === "string" || typeof message === "undefined") {
            return { message };
          } else if (typeof message === "function") {
            return message(val);
          } else {
            return message;
          }
        };
        return this._refinement((val, ctx) => {
          const result = check(val);
          const setError = () => ctx.addIssue({
            code: ZodIssueCode.custom,
            ...getIssueProperties(val)
          });
          if (typeof Promise !== "undefined" && result instanceof Promise) {
            return result.then((data) => {
              if (!data) {
                setError();
                return false;
              } else {
                return true;
              }
            });
          }
          if (!result) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      refinement(check, refinementData) {
        return this._refinement((val, ctx) => {
          if (!check(val)) {
            ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
            return false;
          } else {
            return true;
          }
        });
      }
      _refinement(refinement) {
        return new ZodEffects({
          schema: this,
          typeName: ZodFirstPartyTypeKind.ZodEffects,
          effect: { type: "refinement", refinement }
        });
      }
      superRefine(refinement) {
        return this._refinement(refinement);
      }
      constructor(def) {
        this.spa = this.safeParseAsync;
        this._def = def;
        this.parse = this.parse.bind(this);
        this.safeParse = this.safeParse.bind(this);
        this.parseAsync = this.parseAsync.bind(this);
        this.safeParseAsync = this.safeParseAsync.bind(this);
        this.spa = this.spa.bind(this);
        this.refine = this.refine.bind(this);
        this.refinement = this.refinement.bind(this);
        this.superRefine = this.superRefine.bind(this);
        this.optional = this.optional.bind(this);
        this.nullable = this.nullable.bind(this);
        this.nullish = this.nullish.bind(this);
        this.array = this.array.bind(this);
        this.promise = this.promise.bind(this);
        this.or = this.or.bind(this);
        this.and = this.and.bind(this);
        this.transform = this.transform.bind(this);
        this.brand = this.brand.bind(this);
        this.default = this.default.bind(this);
        this.catch = this.catch.bind(this);
        this.describe = this.describe.bind(this);
        this.pipe = this.pipe.bind(this);
        this.readonly = this.readonly.bind(this);
        this.isNullable = this.isNullable.bind(this);
        this.isOptional = this.isOptional.bind(this);
        this["~standard"] = {
          version: 1,
          vendor: "zod",
          validate: (data) => this["~validate"](data)
        };
      }
      optional() {
        return ZodOptional.create(this, this._def);
      }
      nullable() {
        return ZodNullable.create(this, this._def);
      }
      nullish() {
        return this.nullable().optional();
      }
      array() {
        return ZodArray.create(this);
      }
      promise() {
        return ZodPromise.create(this, this._def);
      }
      or(option) {
        return ZodUnion.create([this, option], this._def);
      }
      and(incoming) {
        return ZodIntersection.create(this, incoming, this._def);
      }
      transform(transform) {
        return new ZodEffects({
          ...processCreateParams(this._def),
          schema: this,
          typeName: ZodFirstPartyTypeKind.ZodEffects,
          effect: { type: "transform", transform }
        });
      }
      default(def) {
        const defaultValueFunc = typeof def === "function" ? def : () => def;
        return new ZodDefault({
          ...processCreateParams(this._def),
          innerType: this,
          defaultValue: defaultValueFunc,
          typeName: ZodFirstPartyTypeKind.ZodDefault
        });
      }
      brand() {
        return new ZodBranded({
          typeName: ZodFirstPartyTypeKind.ZodBranded,
          type: this,
          ...processCreateParams(this._def)
        });
      }
      catch(def) {
        const catchValueFunc = typeof def === "function" ? def : () => def;
        return new ZodCatch({
          ...processCreateParams(this._def),
          innerType: this,
          catchValue: catchValueFunc,
          typeName: ZodFirstPartyTypeKind.ZodCatch
        });
      }
      describe(description) {
        const This = this.constructor;
        return new This({
          ...this._def,
          description
        });
      }
      pipe(target) {
        return ZodPipeline.create(this, target);
      }
      readonly() {
        return ZodReadonly.create(this);
      }
      isOptional() {
        return this.safeParse(void 0).success;
      }
      isNullable() {
        return this.safeParse(null).success;
      }
    };
    cuidRegex = /^c[^\s-]{8,}$/i;
    cuid2Regex = /^[0-9a-z]+$/;
    ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
    uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
    nanoidRegex = /^[a-z0-9_-]{21}$/i;
    jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
    durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
    emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
    _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
    ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
    ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
    ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
    ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
    base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
    base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
    dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
    dateRegex = new RegExp(`^${dateRegexSource}$`);
    ZodString = class _ZodString extends ZodType {
      _parse(input) {
        if (this._def.coerce) {
          input.data = String(input.data);
        }
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.string) {
          const ctx2 = this._getOrReturnCtx(input);
          addIssueToContext(ctx2, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.string,
            received: ctx2.parsedType
          });
          return INVALID;
        }
        const status = new ParseStatus();
        let ctx = void 0;
        for (const check of this._def.checks) {
          if (check.kind === "min") {
            if (input.data.length < check.value) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                minimum: check.value,
                type: "string",
                inclusive: true,
                exact: false,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "max") {
            if (input.data.length > check.value) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                maximum: check.value,
                type: "string",
                inclusive: true,
                exact: false,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "length") {
            const tooBig = input.data.length > check.value;
            const tooSmall = input.data.length < check.value;
            if (tooBig || tooSmall) {
              ctx = this._getOrReturnCtx(input, ctx);
              if (tooBig) {
                addIssueToContext(ctx, {
                  code: ZodIssueCode.too_big,
                  maximum: check.value,
                  type: "string",
                  inclusive: true,
                  exact: true,
                  message: check.message
                });
              } else if (tooSmall) {
                addIssueToContext(ctx, {
                  code: ZodIssueCode.too_small,
                  minimum: check.value,
                  type: "string",
                  inclusive: true,
                  exact: true,
                  message: check.message
                });
              }
              status.dirty();
            }
          } else if (check.kind === "email") {
            if (!emailRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "email",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "emoji") {
            if (!emojiRegex) {
              emojiRegex = new RegExp(_emojiRegex, "u");
            }
            if (!emojiRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "emoji",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "uuid") {
            if (!uuidRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "uuid",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "nanoid") {
            if (!nanoidRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "nanoid",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "cuid") {
            if (!cuidRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "cuid",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "cuid2") {
            if (!cuid2Regex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "cuid2",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "ulid") {
            if (!ulidRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "ulid",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "url") {
            try {
              new URL(input.data);
            } catch {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "url",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "regex") {
            check.regex.lastIndex = 0;
            const testResult = check.regex.test(input.data);
            if (!testResult) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "regex",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "trim") {
            input.data = input.data.trim();
          } else if (check.kind === "includes") {
            if (!input.data.includes(check.value, check.position)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_string,
                validation: { includes: check.value, position: check.position },
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "toLowerCase") {
            input.data = input.data.toLowerCase();
          } else if (check.kind === "toUpperCase") {
            input.data = input.data.toUpperCase();
          } else if (check.kind === "startsWith") {
            if (!input.data.startsWith(check.value)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_string,
                validation: { startsWith: check.value },
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "endsWith") {
            if (!input.data.endsWith(check.value)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_string,
                validation: { endsWith: check.value },
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "datetime") {
            const regex = datetimeRegex(check);
            if (!regex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_string,
                validation: "datetime",
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "date") {
            const regex = dateRegex;
            if (!regex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_string,
                validation: "date",
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "time") {
            const regex = timeRegex(check);
            if (!regex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_string,
                validation: "time",
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "duration") {
            if (!durationRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "duration",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "ip") {
            if (!isValidIP(input.data, check.version)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "ip",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "jwt") {
            if (!isValidJWT(input.data, check.alg)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "jwt",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "cidr") {
            if (!isValidCidr(input.data, check.version)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "cidr",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "base64") {
            if (!base64Regex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "base64",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "base64url") {
            if (!base64urlRegex.test(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                validation: "base64url",
                code: ZodIssueCode.invalid_string,
                message: check.message
              });
              status.dirty();
            }
          } else {
            util.assertNever(check);
          }
        }
        return { status: status.value, value: input.data };
      }
      _regex(regex, validation, message) {
        return this.refinement((data) => regex.test(data), {
          validation,
          code: ZodIssueCode.invalid_string,
          ...errorUtil.errToObj(message)
        });
      }
      _addCheck(check) {
        return new _ZodString({
          ...this._def,
          checks: [...this._def.checks, check]
        });
      }
      email(message) {
        return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
      }
      url(message) {
        return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
      }
      emoji(message) {
        return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
      }
      uuid(message) {
        return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
      }
      nanoid(message) {
        return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
      }
      cuid(message) {
        return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
      }
      cuid2(message) {
        return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
      }
      ulid(message) {
        return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
      }
      base64(message) {
        return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
      }
      base64url(message) {
        return this._addCheck({
          kind: "base64url",
          ...errorUtil.errToObj(message)
        });
      }
      jwt(options) {
        return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
      }
      ip(options) {
        return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
      }
      cidr(options) {
        return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
      }
      datetime(options) {
        if (typeof options === "string") {
          return this._addCheck({
            kind: "datetime",
            precision: null,
            offset: false,
            local: false,
            message: options
          });
        }
        return this._addCheck({
          kind: "datetime",
          precision: typeof options?.precision === "undefined" ? null : options?.precision,
          offset: options?.offset ?? false,
          local: options?.local ?? false,
          ...errorUtil.errToObj(options?.message)
        });
      }
      date(message) {
        return this._addCheck({ kind: "date", message });
      }
      time(options) {
        if (typeof options === "string") {
          return this._addCheck({
            kind: "time",
            precision: null,
            message: options
          });
        }
        return this._addCheck({
          kind: "time",
          precision: typeof options?.precision === "undefined" ? null : options?.precision,
          ...errorUtil.errToObj(options?.message)
        });
      }
      duration(message) {
        return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
      }
      regex(regex, message) {
        return this._addCheck({
          kind: "regex",
          regex,
          ...errorUtil.errToObj(message)
        });
      }
      includes(value, options) {
        return this._addCheck({
          kind: "includes",
          value,
          position: options?.position,
          ...errorUtil.errToObj(options?.message)
        });
      }
      startsWith(value, message) {
        return this._addCheck({
          kind: "startsWith",
          value,
          ...errorUtil.errToObj(message)
        });
      }
      endsWith(value, message) {
        return this._addCheck({
          kind: "endsWith",
          value,
          ...errorUtil.errToObj(message)
        });
      }
      min(minLength, message) {
        return this._addCheck({
          kind: "min",
          value: minLength,
          ...errorUtil.errToObj(message)
        });
      }
      max(maxLength, message) {
        return this._addCheck({
          kind: "max",
          value: maxLength,
          ...errorUtil.errToObj(message)
        });
      }
      length(len, message) {
        return this._addCheck({
          kind: "length",
          value: len,
          ...errorUtil.errToObj(message)
        });
      }
      /**
       * Equivalent to `.min(1)`
       */
      nonempty(message) {
        return this.min(1, errorUtil.errToObj(message));
      }
      trim() {
        return new _ZodString({
          ...this._def,
          checks: [...this._def.checks, { kind: "trim" }]
        });
      }
      toLowerCase() {
        return new _ZodString({
          ...this._def,
          checks: [...this._def.checks, { kind: "toLowerCase" }]
        });
      }
      toUpperCase() {
        return new _ZodString({
          ...this._def,
          checks: [...this._def.checks, { kind: "toUpperCase" }]
        });
      }
      get isDatetime() {
        return !!this._def.checks.find((ch) => ch.kind === "datetime");
      }
      get isDate() {
        return !!this._def.checks.find((ch) => ch.kind === "date");
      }
      get isTime() {
        return !!this._def.checks.find((ch) => ch.kind === "time");
      }
      get isDuration() {
        return !!this._def.checks.find((ch) => ch.kind === "duration");
      }
      get isEmail() {
        return !!this._def.checks.find((ch) => ch.kind === "email");
      }
      get isURL() {
        return !!this._def.checks.find((ch) => ch.kind === "url");
      }
      get isEmoji() {
        return !!this._def.checks.find((ch) => ch.kind === "emoji");
      }
      get isUUID() {
        return !!this._def.checks.find((ch) => ch.kind === "uuid");
      }
      get isNANOID() {
        return !!this._def.checks.find((ch) => ch.kind === "nanoid");
      }
      get isCUID() {
        return !!this._def.checks.find((ch) => ch.kind === "cuid");
      }
      get isCUID2() {
        return !!this._def.checks.find((ch) => ch.kind === "cuid2");
      }
      get isULID() {
        return !!this._def.checks.find((ch) => ch.kind === "ulid");
      }
      get isIP() {
        return !!this._def.checks.find((ch) => ch.kind === "ip");
      }
      get isCIDR() {
        return !!this._def.checks.find((ch) => ch.kind === "cidr");
      }
      get isBase64() {
        return !!this._def.checks.find((ch) => ch.kind === "base64");
      }
      get isBase64url() {
        return !!this._def.checks.find((ch) => ch.kind === "base64url");
      }
      get minLength() {
        let min = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "min") {
            if (min === null || ch.value > min)
              min = ch.value;
          }
        }
        return min;
      }
      get maxLength() {
        let max = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "max") {
            if (max === null || ch.value < max)
              max = ch.value;
          }
        }
        return max;
      }
    };
    ZodString.create = (params) => {
      return new ZodString({
        checks: [],
        typeName: ZodFirstPartyTypeKind.ZodString,
        coerce: params?.coerce ?? false,
        ...processCreateParams(params)
      });
    };
    ZodNumber = class _ZodNumber extends ZodType {
      constructor() {
        super(...arguments);
        this.min = this.gte;
        this.max = this.lte;
        this.step = this.multipleOf;
      }
      _parse(input) {
        if (this._def.coerce) {
          input.data = Number(input.data);
        }
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.number) {
          const ctx2 = this._getOrReturnCtx(input);
          addIssueToContext(ctx2, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.number,
            received: ctx2.parsedType
          });
          return INVALID;
        }
        let ctx = void 0;
        const status = new ParseStatus();
        for (const check of this._def.checks) {
          if (check.kind === "int") {
            if (!util.isInteger(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.invalid_type,
                expected: "integer",
                received: "float",
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "min") {
            const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
            if (tooSmall) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                minimum: check.value,
                type: "number",
                inclusive: check.inclusive,
                exact: false,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "max") {
            const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
            if (tooBig) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                maximum: check.value,
                type: "number",
                inclusive: check.inclusive,
                exact: false,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "multipleOf") {
            if (floatSafeRemainder(input.data, check.value) !== 0) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.not_multiple_of,
                multipleOf: check.value,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "finite") {
            if (!Number.isFinite(input.data)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.not_finite,
                message: check.message
              });
              status.dirty();
            }
          } else {
            util.assertNever(check);
          }
        }
        return { status: status.value, value: input.data };
      }
      gte(value, message) {
        return this.setLimit("min", value, true, errorUtil.toString(message));
      }
      gt(value, message) {
        return this.setLimit("min", value, false, errorUtil.toString(message));
      }
      lte(value, message) {
        return this.setLimit("max", value, true, errorUtil.toString(message));
      }
      lt(value, message) {
        return this.setLimit("max", value, false, errorUtil.toString(message));
      }
      setLimit(kind, value, inclusive, message) {
        return new _ZodNumber({
          ...this._def,
          checks: [
            ...this._def.checks,
            {
              kind,
              value,
              inclusive,
              message: errorUtil.toString(message)
            }
          ]
        });
      }
      _addCheck(check) {
        return new _ZodNumber({
          ...this._def,
          checks: [...this._def.checks, check]
        });
      }
      int(message) {
        return this._addCheck({
          kind: "int",
          message: errorUtil.toString(message)
        });
      }
      positive(message) {
        return this._addCheck({
          kind: "min",
          value: 0,
          inclusive: false,
          message: errorUtil.toString(message)
        });
      }
      negative(message) {
        return this._addCheck({
          kind: "max",
          value: 0,
          inclusive: false,
          message: errorUtil.toString(message)
        });
      }
      nonpositive(message) {
        return this._addCheck({
          kind: "max",
          value: 0,
          inclusive: true,
          message: errorUtil.toString(message)
        });
      }
      nonnegative(message) {
        return this._addCheck({
          kind: "min",
          value: 0,
          inclusive: true,
          message: errorUtil.toString(message)
        });
      }
      multipleOf(value, message) {
        return this._addCheck({
          kind: "multipleOf",
          value,
          message: errorUtil.toString(message)
        });
      }
      finite(message) {
        return this._addCheck({
          kind: "finite",
          message: errorUtil.toString(message)
        });
      }
      safe(message) {
        return this._addCheck({
          kind: "min",
          inclusive: true,
          value: Number.MIN_SAFE_INTEGER,
          message: errorUtil.toString(message)
        })._addCheck({
          kind: "max",
          inclusive: true,
          value: Number.MAX_SAFE_INTEGER,
          message: errorUtil.toString(message)
        });
      }
      get minValue() {
        let min = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "min") {
            if (min === null || ch.value > min)
              min = ch.value;
          }
        }
        return min;
      }
      get maxValue() {
        let max = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "max") {
            if (max === null || ch.value < max)
              max = ch.value;
          }
        }
        return max;
      }
      get isInt() {
        return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
      }
      get isFinite() {
        let max = null;
        let min = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
            return true;
          } else if (ch.kind === "min") {
            if (min === null || ch.value > min)
              min = ch.value;
          } else if (ch.kind === "max") {
            if (max === null || ch.value < max)
              max = ch.value;
          }
        }
        return Number.isFinite(min) && Number.isFinite(max);
      }
    };
    ZodNumber.create = (params) => {
      return new ZodNumber({
        checks: [],
        typeName: ZodFirstPartyTypeKind.ZodNumber,
        coerce: params?.coerce || false,
        ...processCreateParams(params)
      });
    };
    ZodBigInt = class _ZodBigInt extends ZodType {
      constructor() {
        super(...arguments);
        this.min = this.gte;
        this.max = this.lte;
      }
      _parse(input) {
        if (this._def.coerce) {
          try {
            input.data = BigInt(input.data);
          } catch {
            return this._getInvalidInput(input);
          }
        }
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.bigint) {
          return this._getInvalidInput(input);
        }
        let ctx = void 0;
        const status = new ParseStatus();
        for (const check of this._def.checks) {
          if (check.kind === "min") {
            const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
            if (tooSmall) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                type: "bigint",
                minimum: check.value,
                inclusive: check.inclusive,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "max") {
            const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
            if (tooBig) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                type: "bigint",
                maximum: check.value,
                inclusive: check.inclusive,
                message: check.message
              });
              status.dirty();
            }
          } else if (check.kind === "multipleOf") {
            if (input.data % check.value !== BigInt(0)) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.not_multiple_of,
                multipleOf: check.value,
                message: check.message
              });
              status.dirty();
            }
          } else {
            util.assertNever(check);
          }
        }
        return { status: status.value, value: input.data };
      }
      _getInvalidInput(input) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.bigint,
          received: ctx.parsedType
        });
        return INVALID;
      }
      gte(value, message) {
        return this.setLimit("min", value, true, errorUtil.toString(message));
      }
      gt(value, message) {
        return this.setLimit("min", value, false, errorUtil.toString(message));
      }
      lte(value, message) {
        return this.setLimit("max", value, true, errorUtil.toString(message));
      }
      lt(value, message) {
        return this.setLimit("max", value, false, errorUtil.toString(message));
      }
      setLimit(kind, value, inclusive, message) {
        return new _ZodBigInt({
          ...this._def,
          checks: [
            ...this._def.checks,
            {
              kind,
              value,
              inclusive,
              message: errorUtil.toString(message)
            }
          ]
        });
      }
      _addCheck(check) {
        return new _ZodBigInt({
          ...this._def,
          checks: [...this._def.checks, check]
        });
      }
      positive(message) {
        return this._addCheck({
          kind: "min",
          value: BigInt(0),
          inclusive: false,
          message: errorUtil.toString(message)
        });
      }
      negative(message) {
        return this._addCheck({
          kind: "max",
          value: BigInt(0),
          inclusive: false,
          message: errorUtil.toString(message)
        });
      }
      nonpositive(message) {
        return this._addCheck({
          kind: "max",
          value: BigInt(0),
          inclusive: true,
          message: errorUtil.toString(message)
        });
      }
      nonnegative(message) {
        return this._addCheck({
          kind: "min",
          value: BigInt(0),
          inclusive: true,
          message: errorUtil.toString(message)
        });
      }
      multipleOf(value, message) {
        return this._addCheck({
          kind: "multipleOf",
          value,
          message: errorUtil.toString(message)
        });
      }
      get minValue() {
        let min = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "min") {
            if (min === null || ch.value > min)
              min = ch.value;
          }
        }
        return min;
      }
      get maxValue() {
        let max = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "max") {
            if (max === null || ch.value < max)
              max = ch.value;
          }
        }
        return max;
      }
    };
    ZodBigInt.create = (params) => {
      return new ZodBigInt({
        checks: [],
        typeName: ZodFirstPartyTypeKind.ZodBigInt,
        coerce: params?.coerce ?? false,
        ...processCreateParams(params)
      });
    };
    ZodBoolean = class extends ZodType {
      _parse(input) {
        if (this._def.coerce) {
          input.data = Boolean(input.data);
        }
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.boolean) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.boolean,
            received: ctx.parsedType
          });
          return INVALID;
        }
        return OK(input.data);
      }
    };
    ZodBoolean.create = (params) => {
      return new ZodBoolean({
        typeName: ZodFirstPartyTypeKind.ZodBoolean,
        coerce: params?.coerce || false,
        ...processCreateParams(params)
      });
    };
    ZodDate = class _ZodDate extends ZodType {
      _parse(input) {
        if (this._def.coerce) {
          input.data = new Date(input.data);
        }
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.date) {
          const ctx2 = this._getOrReturnCtx(input);
          addIssueToContext(ctx2, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.date,
            received: ctx2.parsedType
          });
          return INVALID;
        }
        if (Number.isNaN(input.data.getTime())) {
          const ctx2 = this._getOrReturnCtx(input);
          addIssueToContext(ctx2, {
            code: ZodIssueCode.invalid_date
          });
          return INVALID;
        }
        const status = new ParseStatus();
        let ctx = void 0;
        for (const check of this._def.checks) {
          if (check.kind === "min") {
            if (input.data.getTime() < check.value) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                message: check.message,
                inclusive: true,
                exact: false,
                minimum: check.value,
                type: "date"
              });
              status.dirty();
            }
          } else if (check.kind === "max") {
            if (input.data.getTime() > check.value) {
              ctx = this._getOrReturnCtx(input, ctx);
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                message: check.message,
                inclusive: true,
                exact: false,
                maximum: check.value,
                type: "date"
              });
              status.dirty();
            }
          } else {
            util.assertNever(check);
          }
        }
        return {
          status: status.value,
          value: new Date(input.data.getTime())
        };
      }
      _addCheck(check) {
        return new _ZodDate({
          ...this._def,
          checks: [...this._def.checks, check]
        });
      }
      min(minDate, message) {
        return this._addCheck({
          kind: "min",
          value: minDate.getTime(),
          message: errorUtil.toString(message)
        });
      }
      max(maxDate, message) {
        return this._addCheck({
          kind: "max",
          value: maxDate.getTime(),
          message: errorUtil.toString(message)
        });
      }
      get minDate() {
        let min = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "min") {
            if (min === null || ch.value > min)
              min = ch.value;
          }
        }
        return min != null ? new Date(min) : null;
      }
      get maxDate() {
        let max = null;
        for (const ch of this._def.checks) {
          if (ch.kind === "max") {
            if (max === null || ch.value < max)
              max = ch.value;
          }
        }
        return max != null ? new Date(max) : null;
      }
    };
    ZodDate.create = (params) => {
      return new ZodDate({
        checks: [],
        coerce: params?.coerce || false,
        typeName: ZodFirstPartyTypeKind.ZodDate,
        ...processCreateParams(params)
      });
    };
    ZodSymbol = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.symbol) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.symbol,
            received: ctx.parsedType
          });
          return INVALID;
        }
        return OK(input.data);
      }
    };
    ZodSymbol.create = (params) => {
      return new ZodSymbol({
        typeName: ZodFirstPartyTypeKind.ZodSymbol,
        ...processCreateParams(params)
      });
    };
    ZodUndefined = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.undefined) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.undefined,
            received: ctx.parsedType
          });
          return INVALID;
        }
        return OK(input.data);
      }
    };
    ZodUndefined.create = (params) => {
      return new ZodUndefined({
        typeName: ZodFirstPartyTypeKind.ZodUndefined,
        ...processCreateParams(params)
      });
    };
    ZodNull = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.null) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.null,
            received: ctx.parsedType
          });
          return INVALID;
        }
        return OK(input.data);
      }
    };
    ZodNull.create = (params) => {
      return new ZodNull({
        typeName: ZodFirstPartyTypeKind.ZodNull,
        ...processCreateParams(params)
      });
    };
    ZodAny = class extends ZodType {
      constructor() {
        super(...arguments);
        this._any = true;
      }
      _parse(input) {
        return OK(input.data);
      }
    };
    ZodAny.create = (params) => {
      return new ZodAny({
        typeName: ZodFirstPartyTypeKind.ZodAny,
        ...processCreateParams(params)
      });
    };
    ZodUnknown = class extends ZodType {
      constructor() {
        super(...arguments);
        this._unknown = true;
      }
      _parse(input) {
        return OK(input.data);
      }
    };
    ZodUnknown.create = (params) => {
      return new ZodUnknown({
        typeName: ZodFirstPartyTypeKind.ZodUnknown,
        ...processCreateParams(params)
      });
    };
    ZodNever = class extends ZodType {
      _parse(input) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.never,
          received: ctx.parsedType
        });
        return INVALID;
      }
    };
    ZodNever.create = (params) => {
      return new ZodNever({
        typeName: ZodFirstPartyTypeKind.ZodNever,
        ...processCreateParams(params)
      });
    };
    ZodVoid = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.undefined) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.void,
            received: ctx.parsedType
          });
          return INVALID;
        }
        return OK(input.data);
      }
    };
    ZodVoid.create = (params) => {
      return new ZodVoid({
        typeName: ZodFirstPartyTypeKind.ZodVoid,
        ...processCreateParams(params)
      });
    };
    ZodArray = class _ZodArray extends ZodType {
      _parse(input) {
        const { ctx, status } = this._processInputParams(input);
        const def = this._def;
        if (ctx.parsedType !== ZodParsedType.array) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.array,
            received: ctx.parsedType
          });
          return INVALID;
        }
        if (def.exactLength !== null) {
          const tooBig = ctx.data.length > def.exactLength.value;
          const tooSmall = ctx.data.length < def.exactLength.value;
          if (tooBig || tooSmall) {
            addIssueToContext(ctx, {
              code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
              minimum: tooSmall ? def.exactLength.value : void 0,
              maximum: tooBig ? def.exactLength.value : void 0,
              type: "array",
              inclusive: true,
              exact: true,
              message: def.exactLength.message
            });
            status.dirty();
          }
        }
        if (def.minLength !== null) {
          if (ctx.data.length < def.minLength.value) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: def.minLength.value,
              type: "array",
              inclusive: true,
              exact: false,
              message: def.minLength.message
            });
            status.dirty();
          }
        }
        if (def.maxLength !== null) {
          if (ctx.data.length > def.maxLength.value) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: def.maxLength.value,
              type: "array",
              inclusive: true,
              exact: false,
              message: def.maxLength.message
            });
            status.dirty();
          }
        }
        if (ctx.common.async) {
          return Promise.all([...ctx.data].map((item, i2) => {
            return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i2));
          })).then((result2) => {
            return ParseStatus.mergeArray(status, result2);
          });
        }
        const result = [...ctx.data].map((item, i2) => {
          return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i2));
        });
        return ParseStatus.mergeArray(status, result);
      }
      get element() {
        return this._def.type;
      }
      min(minLength, message) {
        return new _ZodArray({
          ...this._def,
          minLength: { value: minLength, message: errorUtil.toString(message) }
        });
      }
      max(maxLength, message) {
        return new _ZodArray({
          ...this._def,
          maxLength: { value: maxLength, message: errorUtil.toString(message) }
        });
      }
      length(len, message) {
        return new _ZodArray({
          ...this._def,
          exactLength: { value: len, message: errorUtil.toString(message) }
        });
      }
      nonempty(message) {
        return this.min(1, message);
      }
    };
    ZodArray.create = (schema, params) => {
      return new ZodArray({
        type: schema,
        minLength: null,
        maxLength: null,
        exactLength: null,
        typeName: ZodFirstPartyTypeKind.ZodArray,
        ...processCreateParams(params)
      });
    };
    ZodObject = class _ZodObject extends ZodType {
      constructor() {
        super(...arguments);
        this._cached = null;
        this.nonstrict = this.passthrough;
        this.augment = this.extend;
      }
      _getCached() {
        if (this._cached !== null)
          return this._cached;
        const shape = this._def.shape();
        const keys = util.objectKeys(shape);
        this._cached = { shape, keys };
        return this._cached;
      }
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.object) {
          const ctx2 = this._getOrReturnCtx(input);
          addIssueToContext(ctx2, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.object,
            received: ctx2.parsedType
          });
          return INVALID;
        }
        const { status, ctx } = this._processInputParams(input);
        const { shape, keys: shapeKeys } = this._getCached();
        const extraKeys = [];
        if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
          for (const key in ctx.data) {
            if (!shapeKeys.includes(key)) {
              extraKeys.push(key);
            }
          }
        }
        const pairs = [];
        for (const key of shapeKeys) {
          const keyValidator = shape[key];
          const value = ctx.data[key];
          pairs.push({
            key: { status: "valid", value: key },
            value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
            alwaysSet: key in ctx.data
          });
        }
        if (this._def.catchall instanceof ZodNever) {
          const unknownKeys = this._def.unknownKeys;
          if (unknownKeys === "passthrough") {
            for (const key of extraKeys) {
              pairs.push({
                key: { status: "valid", value: key },
                value: { status: "valid", value: ctx.data[key] }
              });
            }
          } else if (unknownKeys === "strict") {
            if (extraKeys.length > 0) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.unrecognized_keys,
                keys: extraKeys
              });
              status.dirty();
            }
          } else if (unknownKeys === "strip") {
          } else {
            throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
          }
        } else {
          const catchall = this._def.catchall;
          for (const key of extraKeys) {
            const value = ctx.data[key];
            pairs.push({
              key: { status: "valid", value: key },
              value: catchall._parse(
                new ParseInputLazyPath(ctx, value, ctx.path, key)
                //, ctx.child(key), value, getParsedType(value)
              ),
              alwaysSet: key in ctx.data
            });
          }
        }
        if (ctx.common.async) {
          return Promise.resolve().then(async () => {
            const syncPairs = [];
            for (const pair of pairs) {
              const key = await pair.key;
              const value = await pair.value;
              syncPairs.push({
                key,
                value,
                alwaysSet: pair.alwaysSet
              });
            }
            return syncPairs;
          }).then((syncPairs) => {
            return ParseStatus.mergeObjectSync(status, syncPairs);
          });
        } else {
          return ParseStatus.mergeObjectSync(status, pairs);
        }
      }
      get shape() {
        return this._def.shape();
      }
      strict(message) {
        errorUtil.errToObj;
        return new _ZodObject({
          ...this._def,
          unknownKeys: "strict",
          ...message !== void 0 ? {
            errorMap: (issue, ctx) => {
              const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
              if (issue.code === "unrecognized_keys")
                return {
                  message: errorUtil.errToObj(message).message ?? defaultError
                };
              return {
                message: defaultError
              };
            }
          } : {}
        });
      }
      strip() {
        return new _ZodObject({
          ...this._def,
          unknownKeys: "strip"
        });
      }
      passthrough() {
        return new _ZodObject({
          ...this._def,
          unknownKeys: "passthrough"
        });
      }
      // const AugmentFactory =
      //   <Def extends ZodObjectDef>(def: Def) =>
      //   <Augmentation extends ZodRawShape>(
      //     augmentation: Augmentation
      //   ): ZodObject<
      //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
      //     Def["unknownKeys"],
      //     Def["catchall"]
      //   > => {
      //     return new ZodObject({
      //       ...def,
      //       shape: () => ({
      //         ...def.shape(),
      //         ...augmentation,
      //       }),
      //     }) as any;
      //   };
      extend(augmentation) {
        return new _ZodObject({
          ...this._def,
          shape: () => ({
            ...this._def.shape(),
            ...augmentation
          })
        });
      }
      /**
       * Prior to zod@1.0.12 there was a bug in the
       * inferred type of merged objects. Please
       * upgrade if you are experiencing issues.
       */
      merge(merging) {
        const merged = new _ZodObject({
          unknownKeys: merging._def.unknownKeys,
          catchall: merging._def.catchall,
          shape: () => ({
            ...this._def.shape(),
            ...merging._def.shape()
          }),
          typeName: ZodFirstPartyTypeKind.ZodObject
        });
        return merged;
      }
      // merge<
      //   Incoming extends AnyZodObject,
      //   Augmentation extends Incoming["shape"],
      //   NewOutput extends {
      //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
      //       ? Augmentation[k]["_output"]
      //       : k extends keyof Output
      //       ? Output[k]
      //       : never;
      //   },
      //   NewInput extends {
      //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
      //       ? Augmentation[k]["_input"]
      //       : k extends keyof Input
      //       ? Input[k]
      //       : never;
      //   }
      // >(
      //   merging: Incoming
      // ): ZodObject<
      //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
      //   Incoming["_def"]["unknownKeys"],
      //   Incoming["_def"]["catchall"],
      //   NewOutput,
      //   NewInput
      // > {
      //   const merged: any = new ZodObject({
      //     unknownKeys: merging._def.unknownKeys,
      //     catchall: merging._def.catchall,
      //     shape: () =>
      //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
      //     typeName: ZodFirstPartyTypeKind.ZodObject,
      //   }) as any;
      //   return merged;
      // }
      setKey(key, schema) {
        return this.augment({ [key]: schema });
      }
      // merge<Incoming extends AnyZodObject>(
      //   merging: Incoming
      // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
      // ZodObject<
      //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
      //   Incoming["_def"]["unknownKeys"],
      //   Incoming["_def"]["catchall"]
      // > {
      //   // const mergedShape = objectUtil.mergeShapes(
      //   //   this._def.shape(),
      //   //   merging._def.shape()
      //   // );
      //   const merged: any = new ZodObject({
      //     unknownKeys: merging._def.unknownKeys,
      //     catchall: merging._def.catchall,
      //     shape: () =>
      //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
      //     typeName: ZodFirstPartyTypeKind.ZodObject,
      //   }) as any;
      //   return merged;
      // }
      catchall(index) {
        return new _ZodObject({
          ...this._def,
          catchall: index
        });
      }
      pick(mask) {
        const shape = {};
        for (const key of util.objectKeys(mask)) {
          if (mask[key] && this.shape[key]) {
            shape[key] = this.shape[key];
          }
        }
        return new _ZodObject({
          ...this._def,
          shape: () => shape
        });
      }
      omit(mask) {
        const shape = {};
        for (const key of util.objectKeys(this.shape)) {
          if (!mask[key]) {
            shape[key] = this.shape[key];
          }
        }
        return new _ZodObject({
          ...this._def,
          shape: () => shape
        });
      }
      /**
       * @deprecated
       */
      deepPartial() {
        return deepPartialify(this);
      }
      partial(mask) {
        const newShape = {};
        for (const key of util.objectKeys(this.shape)) {
          const fieldSchema = this.shape[key];
          if (mask && !mask[key]) {
            newShape[key] = fieldSchema;
          } else {
            newShape[key] = fieldSchema.optional();
          }
        }
        return new _ZodObject({
          ...this._def,
          shape: () => newShape
        });
      }
      required(mask) {
        const newShape = {};
        for (const key of util.objectKeys(this.shape)) {
          if (mask && !mask[key]) {
            newShape[key] = this.shape[key];
          } else {
            const fieldSchema = this.shape[key];
            let newField = fieldSchema;
            while (newField instanceof ZodOptional) {
              newField = newField._def.innerType;
            }
            newShape[key] = newField;
          }
        }
        return new _ZodObject({
          ...this._def,
          shape: () => newShape
        });
      }
      keyof() {
        return createZodEnum(util.objectKeys(this.shape));
      }
    };
    ZodObject.create = (shape, params) => {
      return new ZodObject({
        shape: () => shape,
        unknownKeys: "strip",
        catchall: ZodNever.create(),
        typeName: ZodFirstPartyTypeKind.ZodObject,
        ...processCreateParams(params)
      });
    };
    ZodObject.strictCreate = (shape, params) => {
      return new ZodObject({
        shape: () => shape,
        unknownKeys: "strict",
        catchall: ZodNever.create(),
        typeName: ZodFirstPartyTypeKind.ZodObject,
        ...processCreateParams(params)
      });
    };
    ZodObject.lazycreate = (shape, params) => {
      return new ZodObject({
        shape,
        unknownKeys: "strip",
        catchall: ZodNever.create(),
        typeName: ZodFirstPartyTypeKind.ZodObject,
        ...processCreateParams(params)
      });
    };
    ZodUnion = class extends ZodType {
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        const options = this._def.options;
        function handleResults(results) {
          for (const result of results) {
            if (result.result.status === "valid") {
              return result.result;
            }
          }
          for (const result of results) {
            if (result.result.status === "dirty") {
              ctx.common.issues.push(...result.ctx.common.issues);
              return result.result;
            }
          }
          const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_union,
            unionErrors
          });
          return INVALID;
        }
        if (ctx.common.async) {
          return Promise.all(options.map(async (option) => {
            const childCtx = {
              ...ctx,
              common: {
                ...ctx.common,
                issues: []
              },
              parent: null
            };
            return {
              result: await option._parseAsync({
                data: ctx.data,
                path: ctx.path,
                parent: childCtx
              }),
              ctx: childCtx
            };
          })).then(handleResults);
        } else {
          let dirty = void 0;
          const issues = [];
          for (const option of options) {
            const childCtx = {
              ...ctx,
              common: {
                ...ctx.common,
                issues: []
              },
              parent: null
            };
            const result = option._parseSync({
              data: ctx.data,
              path: ctx.path,
              parent: childCtx
            });
            if (result.status === "valid") {
              return result;
            } else if (result.status === "dirty" && !dirty) {
              dirty = { result, ctx: childCtx };
            }
            if (childCtx.common.issues.length) {
              issues.push(childCtx.common.issues);
            }
          }
          if (dirty) {
            ctx.common.issues.push(...dirty.ctx.common.issues);
            return dirty.result;
          }
          const unionErrors = issues.map((issues2) => new ZodError(issues2));
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_union,
            unionErrors
          });
          return INVALID;
        }
      }
      get options() {
        return this._def.options;
      }
    };
    ZodUnion.create = (types, params) => {
      return new ZodUnion({
        options: types,
        typeName: ZodFirstPartyTypeKind.ZodUnion,
        ...processCreateParams(params)
      });
    };
    getDiscriminator = (type) => {
      if (type instanceof ZodLazy) {
        return getDiscriminator(type.schema);
      } else if (type instanceof ZodEffects) {
        return getDiscriminator(type.innerType());
      } else if (type instanceof ZodLiteral) {
        return [type.value];
      } else if (type instanceof ZodEnum) {
        return type.options;
      } else if (type instanceof ZodNativeEnum) {
        return util.objectValues(type.enum);
      } else if (type instanceof ZodDefault) {
        return getDiscriminator(type._def.innerType);
      } else if (type instanceof ZodUndefined) {
        return [void 0];
      } else if (type instanceof ZodNull) {
        return [null];
      } else if (type instanceof ZodOptional) {
        return [void 0, ...getDiscriminator(type.unwrap())];
      } else if (type instanceof ZodNullable) {
        return [null, ...getDiscriminator(type.unwrap())];
      } else if (type instanceof ZodBranded) {
        return getDiscriminator(type.unwrap());
      } else if (type instanceof ZodReadonly) {
        return getDiscriminator(type.unwrap());
      } else if (type instanceof ZodCatch) {
        return getDiscriminator(type._def.innerType);
      } else {
        return [];
      }
    };
    ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.object) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.object,
            received: ctx.parsedType
          });
          return INVALID;
        }
        const discriminator = this.discriminator;
        const discriminatorValue = ctx.data[discriminator];
        const option = this.optionsMap.get(discriminatorValue);
        if (!option) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_union_discriminator,
            options: Array.from(this.optionsMap.keys()),
            path: [discriminator]
          });
          return INVALID;
        }
        if (ctx.common.async) {
          return option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
        } else {
          return option._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
        }
      }
      get discriminator() {
        return this._def.discriminator;
      }
      get options() {
        return this._def.options;
      }
      get optionsMap() {
        return this._def.optionsMap;
      }
      /**
       * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
       * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
       * have a different value for each object in the union.
       * @param discriminator the name of the discriminator property
       * @param types an array of object schemas
       * @param params
       */
      static create(discriminator, options, params) {
        const optionsMap = /* @__PURE__ */ new Map();
        for (const type of options) {
          const discriminatorValues = getDiscriminator(type.shape[discriminator]);
          if (!discriminatorValues.length) {
            throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
          }
          for (const value of discriminatorValues) {
            if (optionsMap.has(value)) {
              throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
            }
            optionsMap.set(value, type);
          }
        }
        return new _ZodDiscriminatedUnion({
          typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
          discriminator,
          options,
          optionsMap,
          ...processCreateParams(params)
        });
      }
    };
    ZodIntersection = class extends ZodType {
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        const handleParsed = (parsedLeft, parsedRight) => {
          if (isAborted(parsedLeft) || isAborted(parsedRight)) {
            return INVALID;
          }
          const merged = mergeValues(parsedLeft.value, parsedRight.value);
          if (!merged.valid) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_intersection_types
            });
            return INVALID;
          }
          if (isDirty(parsedLeft) || isDirty(parsedRight)) {
            status.dirty();
          }
          return { status: status.value, value: merged.data };
        };
        if (ctx.common.async) {
          return Promise.all([
            this._def.left._parseAsync({
              data: ctx.data,
              path: ctx.path,
              parent: ctx
            }),
            this._def.right._parseAsync({
              data: ctx.data,
              path: ctx.path,
              parent: ctx
            })
          ]).then(([left, right]) => handleParsed(left, right));
        } else {
          return handleParsed(this._def.left._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          }), this._def.right._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          }));
        }
      }
    };
    ZodIntersection.create = (left, right, params) => {
      return new ZodIntersection({
        left,
        right,
        typeName: ZodFirstPartyTypeKind.ZodIntersection,
        ...processCreateParams(params)
      });
    };
    ZodTuple = class _ZodTuple extends ZodType {
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.array) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.array,
            received: ctx.parsedType
          });
          return INVALID;
        }
        if (ctx.data.length < this._def.items.length) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: this._def.items.length,
            inclusive: true,
            exact: false,
            type: "array"
          });
          return INVALID;
        }
        const rest = this._def.rest;
        if (!rest && ctx.data.length > this._def.items.length) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: this._def.items.length,
            inclusive: true,
            exact: false,
            type: "array"
          });
          status.dirty();
        }
        const items = [...ctx.data].map((item, itemIndex) => {
          const schema = this._def.items[itemIndex] || this._def.rest;
          if (!schema)
            return null;
          return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
        }).filter((x2) => !!x2);
        if (ctx.common.async) {
          return Promise.all(items).then((results) => {
            return ParseStatus.mergeArray(status, results);
          });
        } else {
          return ParseStatus.mergeArray(status, items);
        }
      }
      get items() {
        return this._def.items;
      }
      rest(rest) {
        return new _ZodTuple({
          ...this._def,
          rest
        });
      }
    };
    ZodTuple.create = (schemas, params) => {
      if (!Array.isArray(schemas)) {
        throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
      }
      return new ZodTuple({
        items: schemas,
        typeName: ZodFirstPartyTypeKind.ZodTuple,
        rest: null,
        ...processCreateParams(params)
      });
    };
    ZodRecord = class _ZodRecord extends ZodType {
      get keySchema() {
        return this._def.keyType;
      }
      get valueSchema() {
        return this._def.valueType;
      }
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.object) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.object,
            received: ctx.parsedType
          });
          return INVALID;
        }
        const pairs = [];
        const keyType = this._def.keyType;
        const valueType = this._def.valueType;
        for (const key in ctx.data) {
          pairs.push({
            key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
            value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
            alwaysSet: key in ctx.data
          });
        }
        if (ctx.common.async) {
          return ParseStatus.mergeObjectAsync(status, pairs);
        } else {
          return ParseStatus.mergeObjectSync(status, pairs);
        }
      }
      get element() {
        return this._def.valueType;
      }
      static create(first2, second, third) {
        if (second instanceof ZodType) {
          return new _ZodRecord({
            keyType: first2,
            valueType: second,
            typeName: ZodFirstPartyTypeKind.ZodRecord,
            ...processCreateParams(third)
          });
        }
        return new _ZodRecord({
          keyType: ZodString.create(),
          valueType: first2,
          typeName: ZodFirstPartyTypeKind.ZodRecord,
          ...processCreateParams(second)
        });
      }
    };
    ZodMap = class extends ZodType {
      get keySchema() {
        return this._def.keyType;
      }
      get valueSchema() {
        return this._def.valueType;
      }
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.map) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.map,
            received: ctx.parsedType
          });
          return INVALID;
        }
        const keyType = this._def.keyType;
        const valueType = this._def.valueType;
        const pairs = [...ctx.data.entries()].map(([key, value], index) => {
          return {
            key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
            value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
          };
        });
        if (ctx.common.async) {
          const finalMap = /* @__PURE__ */ new Map();
          return Promise.resolve().then(async () => {
            for (const pair of pairs) {
              const key = await pair.key;
              const value = await pair.value;
              if (key.status === "aborted" || value.status === "aborted") {
                return INVALID;
              }
              if (key.status === "dirty" || value.status === "dirty") {
                status.dirty();
              }
              finalMap.set(key.value, value.value);
            }
            return { status: status.value, value: finalMap };
          });
        } else {
          const finalMap = /* @__PURE__ */ new Map();
          for (const pair of pairs) {
            const key = pair.key;
            const value = pair.value;
            if (key.status === "aborted" || value.status === "aborted") {
              return INVALID;
            }
            if (key.status === "dirty" || value.status === "dirty") {
              status.dirty();
            }
            finalMap.set(key.value, value.value);
          }
          return { status: status.value, value: finalMap };
        }
      }
    };
    ZodMap.create = (keyType, valueType, params) => {
      return new ZodMap({
        valueType,
        keyType,
        typeName: ZodFirstPartyTypeKind.ZodMap,
        ...processCreateParams(params)
      });
    };
    ZodSet = class _ZodSet extends ZodType {
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.set) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.set,
            received: ctx.parsedType
          });
          return INVALID;
        }
        const def = this._def;
        if (def.minSize !== null) {
          if (ctx.data.size < def.minSize.value) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: def.minSize.value,
              type: "set",
              inclusive: true,
              exact: false,
              message: def.minSize.message
            });
            status.dirty();
          }
        }
        if (def.maxSize !== null) {
          if (ctx.data.size > def.maxSize.value) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: def.maxSize.value,
              type: "set",
              inclusive: true,
              exact: false,
              message: def.maxSize.message
            });
            status.dirty();
          }
        }
        const valueType = this._def.valueType;
        function finalizeSet(elements2) {
          const parsedSet = /* @__PURE__ */ new Set();
          for (const element of elements2) {
            if (element.status === "aborted")
              return INVALID;
            if (element.status === "dirty")
              status.dirty();
            parsedSet.add(element.value);
          }
          return { status: status.value, value: parsedSet };
        }
        const elements = [...ctx.data.values()].map((item, i2) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i2)));
        if (ctx.common.async) {
          return Promise.all(elements).then((elements2) => finalizeSet(elements2));
        } else {
          return finalizeSet(elements);
        }
      }
      min(minSize, message) {
        return new _ZodSet({
          ...this._def,
          minSize: { value: minSize, message: errorUtil.toString(message) }
        });
      }
      max(maxSize, message) {
        return new _ZodSet({
          ...this._def,
          maxSize: { value: maxSize, message: errorUtil.toString(message) }
        });
      }
      size(size, message) {
        return this.min(size, message).max(size, message);
      }
      nonempty(message) {
        return this.min(1, message);
      }
    };
    ZodSet.create = (valueType, params) => {
      return new ZodSet({
        valueType,
        minSize: null,
        maxSize: null,
        typeName: ZodFirstPartyTypeKind.ZodSet,
        ...processCreateParams(params)
      });
    };
    ZodFunction = class _ZodFunction extends ZodType {
      constructor() {
        super(...arguments);
        this.validate = this.implement;
      }
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.function) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.function,
            received: ctx.parsedType
          });
          return INVALID;
        }
        function makeArgsIssue(args, error) {
          return makeIssue({
            data: args,
            path: ctx.path,
            errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x2) => !!x2),
            issueData: {
              code: ZodIssueCode.invalid_arguments,
              argumentsError: error
            }
          });
        }
        function makeReturnsIssue(returns, error) {
          return makeIssue({
            data: returns,
            path: ctx.path,
            errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x2) => !!x2),
            issueData: {
              code: ZodIssueCode.invalid_return_type,
              returnTypeError: error
            }
          });
        }
        const params = { errorMap: ctx.common.contextualErrorMap };
        const fn = ctx.data;
        if (this._def.returns instanceof ZodPromise) {
          const me = this;
          return OK(async function(...args) {
            const error = new ZodError([]);
            const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
              error.addIssue(makeArgsIssue(args, e));
              throw error;
            });
            const result = await Reflect.apply(fn, this, parsedArgs);
            const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
              error.addIssue(makeReturnsIssue(result, e));
              throw error;
            });
            return parsedReturns;
          });
        } else {
          const me = this;
          return OK(function(...args) {
            const parsedArgs = me._def.args.safeParse(args, params);
            if (!parsedArgs.success) {
              throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
            }
            const result = Reflect.apply(fn, this, parsedArgs.data);
            const parsedReturns = me._def.returns.safeParse(result, params);
            if (!parsedReturns.success) {
              throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
            }
            return parsedReturns.data;
          });
        }
      }
      parameters() {
        return this._def.args;
      }
      returnType() {
        return this._def.returns;
      }
      args(...items) {
        return new _ZodFunction({
          ...this._def,
          args: ZodTuple.create(items).rest(ZodUnknown.create())
        });
      }
      returns(returnType) {
        return new _ZodFunction({
          ...this._def,
          returns: returnType
        });
      }
      implement(func) {
        const validatedFunc = this.parse(func);
        return validatedFunc;
      }
      strictImplement(func) {
        const validatedFunc = this.parse(func);
        return validatedFunc;
      }
      static create(args, returns, params) {
        return new _ZodFunction({
          args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
          returns: returns || ZodUnknown.create(),
          typeName: ZodFirstPartyTypeKind.ZodFunction,
          ...processCreateParams(params)
        });
      }
    };
    ZodLazy = class extends ZodType {
      get schema() {
        return this._def.getter();
      }
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        const lazySchema = this._def.getter();
        return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
      }
    };
    ZodLazy.create = (getter, params) => {
      return new ZodLazy({
        getter,
        typeName: ZodFirstPartyTypeKind.ZodLazy,
        ...processCreateParams(params)
      });
    };
    ZodLiteral = class extends ZodType {
      _parse(input) {
        if (input.data !== this._def.value) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            received: ctx.data,
            code: ZodIssueCode.invalid_literal,
            expected: this._def.value
          });
          return INVALID;
        }
        return { status: "valid", value: input.data };
      }
      get value() {
        return this._def.value;
      }
    };
    ZodLiteral.create = (value, params) => {
      return new ZodLiteral({
        value,
        typeName: ZodFirstPartyTypeKind.ZodLiteral,
        ...processCreateParams(params)
      });
    };
    ZodEnum = class _ZodEnum extends ZodType {
      _parse(input) {
        if (typeof input.data !== "string") {
          const ctx = this._getOrReturnCtx(input);
          const expectedValues = this._def.values;
          addIssueToContext(ctx, {
            expected: util.joinValues(expectedValues),
            received: ctx.parsedType,
            code: ZodIssueCode.invalid_type
          });
          return INVALID;
        }
        if (!this._cache) {
          this._cache = new Set(this._def.values);
        }
        if (!this._cache.has(input.data)) {
          const ctx = this._getOrReturnCtx(input);
          const expectedValues = this._def.values;
          addIssueToContext(ctx, {
            received: ctx.data,
            code: ZodIssueCode.invalid_enum_value,
            options: expectedValues
          });
          return INVALID;
        }
        return OK(input.data);
      }
      get options() {
        return this._def.values;
      }
      get enum() {
        const enumValues = {};
        for (const val of this._def.values) {
          enumValues[val] = val;
        }
        return enumValues;
      }
      get Values() {
        const enumValues = {};
        for (const val of this._def.values) {
          enumValues[val] = val;
        }
        return enumValues;
      }
      get Enum() {
        const enumValues = {};
        for (const val of this._def.values) {
          enumValues[val] = val;
        }
        return enumValues;
      }
      extract(values, newDef = this._def) {
        return _ZodEnum.create(values, {
          ...this._def,
          ...newDef
        });
      }
      exclude(values, newDef = this._def) {
        return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
          ...this._def,
          ...newDef
        });
      }
    };
    ZodEnum.create = createZodEnum;
    ZodNativeEnum = class extends ZodType {
      _parse(input) {
        const nativeEnumValues = util.getValidEnumValues(this._def.values);
        const ctx = this._getOrReturnCtx(input);
        if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
          const expectedValues = util.objectValues(nativeEnumValues);
          addIssueToContext(ctx, {
            expected: util.joinValues(expectedValues),
            received: ctx.parsedType,
            code: ZodIssueCode.invalid_type
          });
          return INVALID;
        }
        if (!this._cache) {
          this._cache = new Set(util.getValidEnumValues(this._def.values));
        }
        if (!this._cache.has(input.data)) {
          const expectedValues = util.objectValues(nativeEnumValues);
          addIssueToContext(ctx, {
            received: ctx.data,
            code: ZodIssueCode.invalid_enum_value,
            options: expectedValues
          });
          return INVALID;
        }
        return OK(input.data);
      }
      get enum() {
        return this._def.values;
      }
    };
    ZodNativeEnum.create = (values, params) => {
      return new ZodNativeEnum({
        values,
        typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
        ...processCreateParams(params)
      });
    };
    ZodPromise = class extends ZodType {
      unwrap() {
        return this._def.type;
      }
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.promise,
            received: ctx.parsedType
          });
          return INVALID;
        }
        const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
        return OK(promisified.then((data) => {
          return this._def.type.parseAsync(data, {
            path: ctx.path,
            errorMap: ctx.common.contextualErrorMap
          });
        }));
      }
    };
    ZodPromise.create = (schema, params) => {
      return new ZodPromise({
        type: schema,
        typeName: ZodFirstPartyTypeKind.ZodPromise,
        ...processCreateParams(params)
      });
    };
    ZodEffects = class extends ZodType {
      innerType() {
        return this._def.schema;
      }
      sourceType() {
        return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
      }
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        const effect = this._def.effect || null;
        const checkCtx = {
          addIssue: (arg) => {
            addIssueToContext(ctx, arg);
            if (arg.fatal) {
              status.abort();
            } else {
              status.dirty();
            }
          },
          get path() {
            return ctx.path;
          }
        };
        checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
        if (effect.type === "preprocess") {
          const processed = effect.transform(ctx.data, checkCtx);
          if (ctx.common.async) {
            return Promise.resolve(processed).then(async (processed2) => {
              if (status.value === "aborted")
                return INVALID;
              const result = await this._def.schema._parseAsync({
                data: processed2,
                path: ctx.path,
                parent: ctx
              });
              if (result.status === "aborted")
                return INVALID;
              if (result.status === "dirty")
                return DIRTY(result.value);
              if (status.value === "dirty")
                return DIRTY(result.value);
              return result;
            });
          } else {
            if (status.value === "aborted")
              return INVALID;
            const result = this._def.schema._parseSync({
              data: processed,
              path: ctx.path,
              parent: ctx
            });
            if (result.status === "aborted")
              return INVALID;
            if (result.status === "dirty")
              return DIRTY(result.value);
            if (status.value === "dirty")
              return DIRTY(result.value);
            return result;
          }
        }
        if (effect.type === "refinement") {
          const executeRefinement = (acc) => {
            const result = effect.refinement(acc, checkCtx);
            if (ctx.common.async) {
              return Promise.resolve(result);
            }
            if (result instanceof Promise) {
              throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
            }
            return acc;
          };
          if (ctx.common.async === false) {
            const inner = this._def.schema._parseSync({
              data: ctx.data,
              path: ctx.path,
              parent: ctx
            });
            if (inner.status === "aborted")
              return INVALID;
            if (inner.status === "dirty")
              status.dirty();
            executeRefinement(inner.value);
            return { status: status.value, value: inner.value };
          } else {
            return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
              if (inner.status === "aborted")
                return INVALID;
              if (inner.status === "dirty")
                status.dirty();
              return executeRefinement(inner.value).then(() => {
                return { status: status.value, value: inner.value };
              });
            });
          }
        }
        if (effect.type === "transform") {
          if (ctx.common.async === false) {
            const base2 = this._def.schema._parseSync({
              data: ctx.data,
              path: ctx.path,
              parent: ctx
            });
            if (!isValid(base2))
              return INVALID;
            const result = effect.transform(base2.value, checkCtx);
            if (result instanceof Promise) {
              throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
            }
            return { status: status.value, value: result };
          } else {
            return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base2) => {
              if (!isValid(base2))
                return INVALID;
              return Promise.resolve(effect.transform(base2.value, checkCtx)).then((result) => ({
                status: status.value,
                value: result
              }));
            });
          }
        }
        util.assertNever(effect);
      }
    };
    ZodEffects.create = (schema, effect, params) => {
      return new ZodEffects({
        schema,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect,
        ...processCreateParams(params)
      });
    };
    ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
      return new ZodEffects({
        schema,
        effect: { type: "preprocess", transform: preprocess },
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        ...processCreateParams(params)
      });
    };
    ZodOptional = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType === ZodParsedType.undefined) {
          return OK(void 0);
        }
        return this._def.innerType._parse(input);
      }
      unwrap() {
        return this._def.innerType;
      }
    };
    ZodOptional.create = (type, params) => {
      return new ZodOptional({
        innerType: type,
        typeName: ZodFirstPartyTypeKind.ZodOptional,
        ...processCreateParams(params)
      });
    };
    ZodNullable = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType === ZodParsedType.null) {
          return OK(null);
        }
        return this._def.innerType._parse(input);
      }
      unwrap() {
        return this._def.innerType;
      }
    };
    ZodNullable.create = (type, params) => {
      return new ZodNullable({
        innerType: type,
        typeName: ZodFirstPartyTypeKind.ZodNullable,
        ...processCreateParams(params)
      });
    };
    ZodDefault = class extends ZodType {
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        let data = ctx.data;
        if (ctx.parsedType === ZodParsedType.undefined) {
          data = this._def.defaultValue();
        }
        return this._def.innerType._parse({
          data,
          path: ctx.path,
          parent: ctx
        });
      }
      removeDefault() {
        return this._def.innerType;
      }
    };
    ZodDefault.create = (type, params) => {
      return new ZodDefault({
        innerType: type,
        typeName: ZodFirstPartyTypeKind.ZodDefault,
        defaultValue: typeof params.default === "function" ? params.default : () => params.default,
        ...processCreateParams(params)
      });
    };
    ZodCatch = class extends ZodType {
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        const newCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          }
        };
        const result = this._def.innerType._parse({
          data: newCtx.data,
          path: newCtx.path,
          parent: {
            ...newCtx
          }
        });
        if (isAsync(result)) {
          return result.then((result2) => {
            return {
              status: "valid",
              value: result2.status === "valid" ? result2.value : this._def.catchValue({
                get error() {
                  return new ZodError(newCtx.common.issues);
                },
                input: newCtx.data
              })
            };
          });
        } else {
          return {
            status: "valid",
            value: result.status === "valid" ? result.value : this._def.catchValue({
              get error() {
                return new ZodError(newCtx.common.issues);
              },
              input: newCtx.data
            })
          };
        }
      }
      removeCatch() {
        return this._def.innerType;
      }
    };
    ZodCatch.create = (type, params) => {
      return new ZodCatch({
        innerType: type,
        typeName: ZodFirstPartyTypeKind.ZodCatch,
        catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
        ...processCreateParams(params)
      });
    };
    ZodNaN = class extends ZodType {
      _parse(input) {
        const parsedType = this._getType(input);
        if (parsedType !== ZodParsedType.nan) {
          const ctx = this._getOrReturnCtx(input);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: ZodParsedType.nan,
            received: ctx.parsedType
          });
          return INVALID;
        }
        return { status: "valid", value: input.data };
      }
    };
    ZodNaN.create = (params) => {
      return new ZodNaN({
        typeName: ZodFirstPartyTypeKind.ZodNaN,
        ...processCreateParams(params)
      });
    };
    BRAND = Symbol("zod_brand");
    ZodBranded = class extends ZodType {
      _parse(input) {
        const { ctx } = this._processInputParams(input);
        const data = ctx.data;
        return this._def.type._parse({
          data,
          path: ctx.path,
          parent: ctx
        });
      }
      unwrap() {
        return this._def.type;
      }
    };
    ZodPipeline = class _ZodPipeline extends ZodType {
      _parse(input) {
        const { status, ctx } = this._processInputParams(input);
        if (ctx.common.async) {
          const handleAsync = async () => {
            const inResult = await this._def.in._parseAsync({
              data: ctx.data,
              path: ctx.path,
              parent: ctx
            });
            if (inResult.status === "aborted")
              return INVALID;
            if (inResult.status === "dirty") {
              status.dirty();
              return DIRTY(inResult.value);
            } else {
              return this._def.out._parseAsync({
                data: inResult.value,
                path: ctx.path,
                parent: ctx
              });
            }
          };
          return handleAsync();
        } else {
          const inResult = this._def.in._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inResult.status === "aborted")
            return INVALID;
          if (inResult.status === "dirty") {
            status.dirty();
            return {
              status: "dirty",
              value: inResult.value
            };
          } else {
            return this._def.out._parseSync({
              data: inResult.value,
              path: ctx.path,
              parent: ctx
            });
          }
        }
      }
      static create(a, b2) {
        return new _ZodPipeline({
          in: a,
          out: b2,
          typeName: ZodFirstPartyTypeKind.ZodPipeline
        });
      }
    };
    ZodReadonly = class extends ZodType {
      _parse(input) {
        const result = this._def.innerType._parse(input);
        const freeze = (data) => {
          if (isValid(data)) {
            data.value = Object.freeze(data.value);
          }
          return data;
        };
        return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
      }
      unwrap() {
        return this._def.innerType;
      }
    };
    ZodReadonly.create = (type, params) => {
      return new ZodReadonly({
        innerType: type,
        typeName: ZodFirstPartyTypeKind.ZodReadonly,
        ...processCreateParams(params)
      });
    };
    late = {
      object: ZodObject.lazycreate
    };
    (function(ZodFirstPartyTypeKind2) {
      ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
      ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
      ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
      ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
      ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
      ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
      ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
      ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
      ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
      ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
      ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
      ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
      ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
      ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
      ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
      ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
      ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
      ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
      ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
      ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
      ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
      ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
      ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
      ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
      ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
      ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
      ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
      ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
      ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
      ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
      ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
      ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
      ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
      ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
      ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
      ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
    })(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
    instanceOfType = (cls, params = {
      message: `Input not instance of ${cls.name}`
    }) => custom((data) => data instanceof cls, params);
    stringType = ZodString.create;
    numberType = ZodNumber.create;
    nanType = ZodNaN.create;
    bigIntType = ZodBigInt.create;
    booleanType = ZodBoolean.create;
    dateType = ZodDate.create;
    symbolType = ZodSymbol.create;
    undefinedType = ZodUndefined.create;
    nullType = ZodNull.create;
    anyType = ZodAny.create;
    unknownType = ZodUnknown.create;
    neverType = ZodNever.create;
    voidType = ZodVoid.create;
    arrayType = ZodArray.create;
    objectType = ZodObject.create;
    strictObjectType = ZodObject.strictCreate;
    unionType = ZodUnion.create;
    discriminatedUnionType = ZodDiscriminatedUnion.create;
    intersectionType = ZodIntersection.create;
    tupleType = ZodTuple.create;
    recordType = ZodRecord.create;
    mapType = ZodMap.create;
    setType = ZodSet.create;
    functionType = ZodFunction.create;
    lazyType = ZodLazy.create;
    literalType = ZodLiteral.create;
    enumType = ZodEnum.create;
    nativeEnumType = ZodNativeEnum.create;
    promiseType = ZodPromise.create;
    effectsType = ZodEffects.create;
    optionalType = ZodOptional.create;
    nullableType = ZodNullable.create;
    preprocessType = ZodEffects.createWithPreprocess;
    pipelineType = ZodPipeline.create;
    ostring = () => stringType().optional();
    onumber = () => numberType().optional();
    oboolean = () => booleanType().optional();
    coerce = {
      string: (arg) => ZodString.create({ ...arg, coerce: true }),
      number: (arg) => ZodNumber.create({ ...arg, coerce: true }),
      boolean: (arg) => ZodBoolean.create({
        ...arg,
        coerce: true
      }),
      bigint: (arg) => ZodBigInt.create({ ...arg, coerce: true }),
      date: (arg) => ZodDate.create({ ...arg, coerce: true })
    };
    NEVER = INVALID;
  }
});

// node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});
var init_external = __esm({
  "node_modules/zod/v3/external.js"() {
    init_errors();
    init_parseUtil();
    init_typeAliases();
    init_util();
    init_types();
    init_ZodError();
  }
});

// node_modules/zod/index.js
var init_zod = __esm({
  "node_modules/zod/index.js"() {
    init_external();
    init_external();
  }
});

// src/_shared/config.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
function configDir() {
  return join(homedir(), ".memarium");
}
function configPath() {
  return join(configDir(), "config.json");
}
function migrateLegacyConfigDir() {
  const legacy = join(homedir(), ".vibebook");
  const dir = configDir();
  if (existsSync(dir) || !existsSync(legacy)) return;
  try {
    renameSync(legacy, dir);
    const p2 = configPath();
    let repoPath = join(dir, "session-repo");
    if (existsSync(p2)) {
      const raw = readFileSync(p2, "utf8");
      const fixed = raw.split(legacy).join(dir).split("~/.vibebook").join("~/.memarium");
      if (fixed !== raw) writeFileSync(p2, fixed);
      try {
        const parsed = JSON.parse(fixed);
        if (parsed.repoPath) repoPath = parsed.repoPath.replace(/^~(?=$|\/)/, homedir());
      } catch {
      }
    }
    const agg = join(dir, "aggregated");
    if (existsSync(agg)) {
      spawnSync("git", ["-C", repoPath, "worktree", "repair", agg], { stdio: "ignore", timeout: 1e4 });
    }
  } catch {
  }
}
var DEFAULT_THREADING_CONCURRENCY, DEFAULT_THREADING_MAX_ATTEMPTS, Schema;
var init_config = __esm({
  "src/_shared/config.ts"() {
    "use strict";
    init_zod();
    DEFAULT_THREADING_CONCURRENCY = 4;
    DEFAULT_THREADING_MAX_ATTEMPTS = 3;
    Schema = external_exports.object({
      repoPath: external_exports.string(),
      repoUrl: external_exports.string(),
      deviceBranch: external_exports.string().default(""),
      runner: external_exports.enum(["claude-cli", "anthropic-api"]).default("claude-cli"),
      /** When true, the user opted into the CI book-aggregation workflow
       *  (scripts/merge-books.mjs runs on push to any non-main branch and
       *  merges device books into main). Purely informational — the workflow
       *  yaml + script live in the user's repo, not driven by this flag. */
      enableAggregateCI: external_exports.boolean().default(false),
      /** When true, include the assistant's reasoning/thinking content in synced
       *  raw_sessions/*.md files. Improves digest quality (the summarizing LLM
       *  can see WHY the assistant chose a path) but can grow each md file by
       *  30-100%. Recommended when summarizing with a 400K+ context model;
       *  recommended off when summarizing with a smaller model. Default: true. */
      includeReasoning: external_exports.boolean().default(true),
      threadingConcurrency: external_exports.number().int().positive().default(DEFAULT_THREADING_CONCURRENCY),
      threadingMaxAttempts: external_exports.number().int().positive().default(DEFAULT_THREADING_MAX_ATTEMPTS),
      digestEnabled: external_exports.boolean().default(true)
    });
  }
});

// src/memarium-home.ts
import { homedir as homedir2 } from "node:os";
import { join as join2 } from "node:path";
function memariumHome() {
  return process.env.MEMARIUM_DIR || join2(homedir2(), ".memarium");
}
var init_memarium_home = __esm({
  "src/memarium-home.ts"() {
    "use strict";
  }
});

// src/spool/plugin-config.ts
import { existsSync as existsSync2, readFileSync as readFileSync2 } from "node:fs";
import { join as join3 } from "node:path";
function configPath2() {
  return join3(memariumHome(), "config.json");
}
function defaultPluginConfig() {
  return {
    repoPath: join3(memariumHome(), "session-repo"),
    repoUrl: "",
    deviceBranch: "",
    runner: "claude-cli",
    enableAggregateCI: false,
    includeReasoning: true,
    threadingConcurrency: 4,
    threadingMaxAttempts: 3,
    digestEnabled: true
  };
}
function readPluginConfig() {
  if (!process.env.MEMARIUM_DIR) migrateLegacyConfigDir();
  if (!existsSync2(configPath2())) return defaultPluginConfig();
  try {
    const raw = readFileSync2(configPath2(), "utf8");
    return JSON.parse(raw);
  } catch {
    return defaultPluginConfig();
  }
}
var init_plugin_config = __esm({
  "src/spool/plugin-config.ts"() {
    "use strict";
    init_config();
    init_memarium_home();
  }
});

// src/_shared/repo-data-dir.ts
import { join as join4 } from "node:path";
function dataDirAbs(repoPath) {
  return join4(repoPath, REPO_DATA_DIR);
}
var REPO_DATA_DIR, INDEX_REL;
var init_repo_data_dir = __esm({
  "src/_shared/repo-data-dir.ts"() {
    "use strict";
    REPO_DATA_DIR = ".memarium";
    INDEX_REL = `${REPO_DATA_DIR}/index.json`;
  }
});

// src/_shared/index-store.ts
import { mkdirSync as mkdirSync2, readFileSync as readFileSync3, writeFileSync as writeFileSync2, existsSync as existsSync3 } from "node:fs";
import { join as join5 } from "node:path";
function loadIndex(repoRoot) {
  const p2 = join5(repoRoot, INDEX_REL);
  if (!existsSync3(p2)) return { version: 1, entries: {} };
  const parsed = JSON.parse(readFileSync3(p2, "utf8"));
  if (parsed.version !== 1) throw new Error(`unsupported index version: ${parsed.version}`);
  for (const entry of Object.values(parsed.entries)) {
    if (entry && typeof entry.relativePath === "string") {
      entry.relativePath = entry.relativePath.replace(/\\/g, "/");
    }
  }
  return parsed;
}
function saveIndex(repoRoot, idx) {
  const p2 = join5(repoRoot, INDEX_REL);
  mkdirSync2(dataDirAbs(repoRoot), { recursive: true });
  writeFileSync2(p2, JSON.stringify(idx, null, 2) + "\n");
}
function keyFor(tool, sessionId) {
  return `${tool}:${sessionId}`;
}
function upsertEntry(idx, entry) {
  idx.entries[keyFor(entry.tool, entry.sessionId)] = entry;
}
function hasUnchanged(idx, tool, sessionId, mtimeMs, sha256) {
  const e = idx.entries[keyFor(tool, sessionId)];
  return !!e && e.sourceMtimeMs === mtimeMs && e.sourceSha256 === sha256;
}
var init_index_store = __esm({
  "src/_shared/index-store.ts"() {
    "use strict";
    init_repo_data_dir();
  }
});

// src/_shared/atomic-write.ts
import { randomBytes } from "node:crypto";
import { closeSync, fchmodSync, fsyncSync, openSync, renameSync as renameSync2, rmSync, statSync, writeFileSync as writeFileSync3 } from "node:fs";
import { basename, dirname, join as join6 } from "node:path";
function tempSiblingPath(target) {
  seq = (seq + 1) % 16777216;
  const uniq = `${process.pid}-${seq.toString(36)}-${randomBytes(4).toString("hex")}`;
  return join6(dirname(target), `${basename(target)}.tmp-${uniq}`);
}
function modeToPreserve(target) {
  try {
    return statSync(target).mode & 4095;
  } catch {
    return NEW_FILE_MODE;
  }
}
function writeFileAtomicSync(target, data) {
  const mode = modeToPreserve(target);
  const tmp = tempSiblingPath(target);
  const fd = openSync(tmp, "wx");
  try {
    try {
      writeFileSync3(fd, data);
      fchmodSync(fd, mode);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    renameSync2(tmp, target);
  } catch (err) {
    try {
      rmSync(tmp, { force: true });
    } catch {
    }
    throw err;
  }
}
var seq, NEW_FILE_MODE;
var init_atomic_write = __esm({
  "src/_shared/atomic-write.ts"() {
    "use strict";
    seq = 0;
    NEW_FILE_MODE = 384;
  }
});

// src/memory/types.ts
function memoryKey(entry) {
  return entry.id;
}
function emptyMemoryIndex() {
  return { version: 1, entries: {} };
}
var init_types2 = __esm({
  "src/memory/types.ts"() {
    "use strict";
  }
});

// src/memory/index-store.ts
import { existsSync as existsSync4, mkdirSync as mkdirSync3, readFileSync as readFileSync4 } from "node:fs";
import { dirname as dirname2, join as join7 } from "node:path";
function loadMemoryIndexStrict(repoRoot) {
  const p2 = join7(repoRoot, MEMORY_INDEX_REL);
  if (!existsSync4(p2)) return { kind: "absent" };
  let parsed;
  try {
    parsed = JSON.parse(readFileSync4(p2, "utf8"));
  } catch (err) {
    return { kind: "corrupt", reason: `unparseable JSON (${err.message})` };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { kind: "corrupt", reason: "not a JSON object" };
  }
  const obj = parsed;
  if (obj.version !== 1) return { kind: "corrupt", reason: `unsupported index version ${JSON.stringify(obj.version)}` };
  if (!obj.entries || typeof obj.entries !== "object" || Array.isArray(obj.entries)) {
    return { kind: "corrupt", reason: "missing or non-object `entries` map" };
  }
  return { kind: "ok", index: parsed };
}
function loadMemoryIndex(repoRoot) {
  const loaded = loadMemoryIndexStrict(repoRoot);
  return loaded.kind === "ok" ? loaded.index : emptyMemoryIndex();
}
function saveMemoryIndex(repoRoot, idx) {
  const p2 = join7(repoRoot, MEMORY_INDEX_REL);
  mkdirSync3(dirname2(p2), { recursive: true });
  writeFileAtomicSync(p2, JSON.stringify(idx, null, 2) + "\n");
}
function upsertMemory(idx, entry) {
  idx.entries[memoryKey(entry)] = entry;
}
var MEMORY_INDEX_REL;
var init_index_store2 = __esm({
  "src/memory/index-store.ts"() {
    "use strict";
    init_atomic_write();
    init_repo_data_dir();
    init_types2();
    MEMORY_INDEX_REL = `${REPO_DATA_DIR}/index.memory.json`;
  }
});

// src/spool/skip-store.ts
import { mkdirSync as mkdirSync4, readFileSync as readFileSync5, writeFileSync as writeFileSync4, existsSync as existsSync5 } from "node:fs";
import { join as join8 } from "node:path";
function loadSkips(repoRoot) {
  const p2 = join8(repoRoot, SKIP_INDEX_REL);
  if (!existsSync5(p2)) return { version: 1, sessions: {} };
  try {
    const parsed = JSON.parse(readFileSync5(p2, "utf8"));
    if (parsed?.version !== 1 || typeof parsed.sessions !== "object" || !parsed.sessions || Array.isArray(parsed.sessions)) {
      return { version: 1, sessions: {} };
    }
    return parsed;
  } catch {
    return { version: 1, sessions: {} };
  }
}
function saveSkips(repoRoot, idx) {
  mkdirSync4(dataDirAbs(repoRoot), { recursive: true });
  writeFileSync4(join8(repoRoot, SKIP_INDEX_REL), JSON.stringify(idx, null, 2) + "\n");
}
function upsertSkips(idx, sessions, at) {
  let added = 0;
  for (const s of sessions) {
    const id = typeof s?.sessionId === "string" ? s.sessionId.trim() : "";
    if (!id) continue;
    if (!idx.sessions[id]) added++;
    const prev = idx.sessions[id];
    const reason = typeof s.reason === "string" && s.reason.trim() ? s.reason.slice(0, 200) : prev?.reason ?? "skipped";
    idx.sessions[id] = { reason, at: prev?.at ?? at };
  }
  return added;
}
var SKIP_INDEX_REL;
var init_skip_store = __esm({
  "src/spool/skip-store.ts"() {
    "use strict";
    init_repo_data_dir();
    SKIP_INDEX_REL = `${REPO_DATA_DIR}/index.skips.json`;
  }
});

// src/digest/consumed.ts
function consumedSessions(repoPath) {
  const consumed = /* @__PURE__ */ new Set();
  for (const e of Object.values(loadMemoryIndex(repoPath).entries)) {
    if (!e || typeof e !== "object") continue;
    if (e.type !== "episodic") continue;
    const ss = e.sourceSessions;
    if (Array.isArray(ss)) {
      for (const sid of ss) if (typeof sid === "string") consumed.add(sid);
    }
  }
  for (const sid of Object.keys(loadSkips(repoPath).sessions)) consumed.add(sid);
  return consumed;
}
var init_consumed = __esm({
  "src/digest/consumed.ts"() {
    "use strict";
    init_index_store2();
    init_skip_store();
  }
});

// src/_shared/digest/project-filter.ts
function isRealProjectPath(slugOrPath) {
  if (!slugOrPath || slugOrPath === "root" || slugOrPath === "home") return false;
  const lower = slugOrPath.toLowerCase();
  if (lower.includes(".worktrees-")) return false;
  if (lower.endsWith(".code-workspace") || lower.endsWith("-workspacestorage")) return false;
  if (lower.endsWith("-workspace.json")) return false;
  if (/^\d{10,}/.test(slugOrPath)) return false;
  if (/^[a-f0-9]{20,}$/.test(slugOrPath)) return false;
  return true;
}
var init_project_filter = __esm({
  "src/_shared/digest/project-filter.ts"() {
    "use strict";
  }
});

// src/commands/list-projects.ts
var list_projects_exports = {};
__export(list_projects_exports, {
  buildListProjectsPayload: () => buildListProjectsPayload,
  listProjectsCmd: () => listProjectsCmd
});
function buildListProjectsPayload(cwd = process.cwd()) {
  const cfg = readPluginConfig();
  const indexFile = loadIndex(cfg.repoPath);
  const memIndex = loadMemoryIndex(cfg.repoPath);
  const consumed = consumedSessions(cfg.repoPath);
  const stats = /* @__PURE__ */ new Map();
  const ensure = (project) => {
    let s = stats.get(project);
    if (!s) {
      s = {
        project,
        totalSessions: 0,
        consumedSessions: 0,
        pendingSessions: 0,
        episodes: 0,
        memories: 0,
        lastTouchedAt: null
      };
      stats.set(project, s);
    }
    return s;
  };
  for (const e of Object.values(indexFile.entries)) {
    if (!isRealProjectPath(e.project)) continue;
    const s = ensure(e.project);
    s.totalSessions++;
    if (consumed.has(e.sessionId)) s.consumedSessions++;
  }
  const MEMORY_TYPES2 = /* @__PURE__ */ new Set(["core", "semantic", "episodic", "procedural"]);
  for (const e of Object.values(memIndex.entries)) {
    if (!e || typeof e !== "object") continue;
    const m = e;
    if (typeof m.project !== "string" || !isRealProjectPath(m.project)) continue;
    if (typeof m.type !== "string" || !MEMORY_TYPES2.has(m.type)) continue;
    const s = ensure(m.project);
    s.memories++;
    if (m.type === "episodic") s.episodes++;
    if (typeof m.updatedAt === "string") s.lastTouchedAt = laterOf(s.lastTouchedAt, m.updatedAt);
  }
  for (const s of stats.values()) {
    s.pendingSessions = s.totalSessions - s.consumedSessions;
  }
  const projects = [...stats.values()].sort((a, b2) => {
    if (a.pendingSessions !== b2.pendingSessions) return b2.pendingSessions - a.pendingSessions;
    return a.project.localeCompare(b2.project);
  });
  return {
    projects,
    meta: {
      isInSessionRepo: pathsEqual(cwd, cfg.repoPath),
      sessionRepoPath: cfg.repoPath
    }
  };
}
function laterOf(a, b2) {
  if (!a) return b2;
  return a > b2 ? a : b2;
}
function pathsEqual(a, b2) {
  const trim = (p2) => p2.replace(/\/+$/, "");
  return trim(a) === trim(b2);
}
async function listProjectsCmd() {
  const payload = buildListProjectsPayload();
  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
}
var init_list_projects = __esm({
  "src/commands/list-projects.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store();
    init_index_store2();
    init_consumed();
    init_project_filter();
  }
});

// src/qa/types.ts
function qaKey(e) {
  return e.id;
}
function emptyQaIndex() {
  return { version: 1, entries: {} };
}
var init_types3 = __esm({
  "src/qa/types.ts"() {
    "use strict";
  }
});

// src/qa/index-store.ts
import { existsSync as existsSync6, mkdirSync as mkdirSync5, readFileSync as readFileSync6, writeFileSync as writeFileSync5 } from "node:fs";
import { dirname as dirname3, join as join9 } from "node:path";
function loadQaIndex(repoRoot) {
  const p2 = join9(repoRoot, QA_INDEX_REL);
  if (!existsSync6(p2)) return emptyQaIndex();
  try {
    const parsed = JSON.parse(readFileSync6(p2, "utf8"));
    if (parsed.version !== 1 || !parsed.entries) return emptyQaIndex();
    return parsed;
  } catch {
    return emptyQaIndex();
  }
}
function saveQaIndex(repoRoot, idx) {
  const p2 = join9(repoRoot, QA_INDEX_REL);
  mkdirSync5(dirname3(p2), { recursive: true });
  writeFileSync5(p2, JSON.stringify(idx, null, 2) + "\n");
}
function upsertQa(idx, entry) {
  idx.entries[qaKey(entry)] = entry;
}
var QA_INDEX_REL;
var init_index_store3 = __esm({
  "src/qa/index-store.ts"() {
    "use strict";
    init_repo_data_dir();
    init_types3();
    QA_INDEX_REL = `${REPO_DATA_DIR}/index.qa.json`;
  }
});

// src/entity/types.ts
function entityKey(e) {
  return e.id;
}
function emptyEntityIndex() {
  return { version: 1, entries: {} };
}
var init_types4 = __esm({
  "src/entity/types.ts"() {
    "use strict";
  }
});

// src/entity/index-store.ts
import { existsSync as existsSync7, mkdirSync as mkdirSync6, readFileSync as readFileSync7, writeFileSync as writeFileSync6 } from "node:fs";
import { dirname as dirname4, join as join10 } from "node:path";
function loadEntityIndex(repoRoot) {
  const p2 = join10(repoRoot, ENTITY_INDEX_REL);
  if (!existsSync7(p2)) return emptyEntityIndex();
  try {
    const parsed = JSON.parse(readFileSync7(p2, "utf8"));
    if (parsed.version !== 1 || !parsed.entries) return emptyEntityIndex();
    return parsed;
  } catch {
    return emptyEntityIndex();
  }
}
function saveEntityIndex(repoRoot, idx) {
  const p2 = join10(repoRoot, ENTITY_INDEX_REL);
  mkdirSync6(dirname4(p2), { recursive: true });
  writeFileSync6(p2, JSON.stringify(idx, null, 2) + "\n");
}
function upsertEntity(idx, entry) {
  idx.entries[entityKey(entry)] = entry;
}
var ENTITY_INDEX_REL;
var init_index_store4 = __esm({
  "src/entity/index-store.ts"() {
    "use strict";
    init_repo_data_dir();
    init_types4();
    ENTITY_INDEX_REL = `${REPO_DATA_DIR}/index.entity.json`;
  }
});

// src/memory/dates.ts
function calendarDate(v) {
  if (typeof v !== "string") return null;
  const ts = Date.parse(v);
  if (!isFinite(ts)) return null;
  try {
    return new Date(ts).toISOString().slice(0, 10);
  } catch {
    return null;
  }
}
function epochMs(v) {
  if (typeof v !== "string") return null;
  const ts = Date.parse(v);
  return Number.isFinite(ts) ? ts : null;
}
var init_dates = __esm({
  "src/memory/dates.ts"() {
    "use strict";
  }
});

// src/memory/source-resolver.ts
import { existsSync as existsSync8 } from "node:fs";
import { join as join11 } from "node:path";
function aggregatedOverlayPath() {
  return join11(memariumHome(), "aggregated");
}
function mergeIndexById(local, overlay) {
  const entries = {};
  const sources = {};
  for (const [id, e] of Object.entries(overlay)) {
    entries[id] = e;
    sources[id] = "overlay";
  }
  for (const [id, e] of Object.entries(local)) {
    const ex = entries[id];
    if (!ex || localWins(e.updatedAt, ex.updatedAt)) {
      entries[id] = e;
      sources[id] = "local";
    }
  }
  return { entries, sources };
}
function localWins(localAt, overlayAt) {
  const localMs = epochMs(localAt);
  const overlayMs = epochMs(overlayAt);
  if (overlayMs === null) return true;
  if (localMs === null) return false;
  if (calendarDate(localAt) === calendarDate(overlayAt)) return true;
  return localMs >= overlayMs;
}
function resolveMemoryView(repoPath, overlayRoot = aggregatedOverlayPath()) {
  const local = loadMemoryIndex(repoPath).entries;
  let overlayEntries = {};
  let overlayPresent = false;
  if (overlayRoot && overlayRoot !== repoPath && existsSync8(join11(overlayRoot, MEMORY_INDEX_REL))) {
    overlayPresent = true;
    overlayEntries = loadMemoryIndex(overlayRoot).entries;
  }
  const { entries, sources } = mergeIndexById(local, overlayEntries);
  return {
    entries,
    sources,
    roots: { local: repoPath, overlay: overlayPresent ? overlayRoot : null },
    overlayPresent
  };
}
function resolveEntryAbsPath(view2, id) {
  const e = view2.entries[id];
  if (!e) return null;
  const root = view2.sources[id] === "overlay" && view2.roots.overlay ? view2.roots.overlay : view2.roots.local;
  return join11(root, e.path);
}
var init_source_resolver = __esm({
  "src/memory/source-resolver.ts"() {
    "use strict";
    init_memarium_home();
    init_dates();
    init_index_store2();
  }
});

// src/commands/status.ts
var status_exports = {};
__export(status_exports, {
  buildStatusPayload: () => buildStatusPayload,
  statusCmd: () => statusCmd
});
function buildStatusPayload(cwd = process.cwd()) {
  const cfg = readPluginConfig();
  const lp = buildListProjectsPayload(cwd);
  let total = 0, digested = 0, pending = 0, episodes = 0;
  for (const p2 of lp.projects) {
    total += p2.totalSessions;
    digested += p2.consumedSessions;
    pending += p2.pendingSessions;
    episodes += p2.episodes;
  }
  const pendingByProject = lp.projects.filter((p2) => p2.pendingSessions > 0).map((p2) => ({ project: p2.project, pending: p2.pendingSessions }));
  const localIdx = loadMemoryIndex(cfg.repoPath);
  const localMem = Object.keys(localIdx.entries).length;
  const view2 = resolveMemoryView(cfg.repoPath);
  const siblingOnly = Object.keys(view2.entries).filter((id) => !(id in localIdx.entries)).length;
  return {
    sessions: {
      total,
      digested,
      pending,
      coveragePct: total > 0 ? Math.round(digested / total * 100) : 0
    },
    episodes,
    memory: {
      typedMemory: localMem,
      entities: Object.keys(loadEntityIndex(cfg.repoPath).entries).length,
      qa: Object.keys(loadQaIndex(cfg.repoPath).entries).length
    },
    crossDevice: {
      overlayPresent: view2.overlayPresent,
      overlayPath: view2.roots.overlay,
      memory: { local: localMem, merged: Object.keys(view2.entries).length, siblingOnly }
    },
    pendingByProject,
    meta: { sessionRepoPath: cfg.repoPath }
  };
}
async function statusCmd() {
  process.stdout.write(JSON.stringify(buildStatusPayload(), null, 2) + "\n");
}
var init_status = __esm({
  "src/commands/status.ts"() {
    "use strict";
    init_plugin_config();
    init_list_projects();
    init_index_store2();
    init_index_store3();
    init_index_store4();
    init_source_resolver();
  }
});

// src/_shared/digest/session-signal.ts
function isMemariumMetaSession(mdBody) {
  const userTexts = extractUserTexts(mdBody);
  const first2 = (userTexts[0] ?? "").trimStart();
  if (/^\/memarium(\b|$)/i.test(first2)) return true;
  if (/^\/loop\s+\/memarium(\b|$)/i.test(first2)) return true;
  if (first2.includes("skills/memarium/SKILL.md")) return true;
  return false;
}
function extractSessionSignals(mdBody) {
  const userTexts = extractUserTexts(mdBody);
  const joined = userTexts.join(" ").replace(/\s+/g, " ").trim();
  const titleSrc = userTexts[0] ?? "";
  const titleClean = titleSrc.replace(/\s+/g, " ").trim();
  const title = titleClean.length > 80 ? titleClean.slice(0, 80) : titleClean;
  const preview = joined.length > 300 ? joined.slice(0, 300) + "\u2026" : joined;
  const score = scoreText(joined, userTexts.join(" ").length, mdBody.length);
  return { title, preview, insightScore: score };
}
function extractUserTexts(md) {
  const out = [];
  const lines = md.split("\n");
  let inUser = false;
  let buf = [];
  for (const line3 of lines) {
    if (/^## User\b/.test(line3)) {
      if (buf.length > 0) {
        out.push(buf.join("\n").trim());
        buf = [];
      }
      inUser = true;
      continue;
    }
    if (/^## /.test(line3)) {
      if (inUser && buf.length > 0) {
        out.push(buf.join("\n").trim());
        buf = [];
      }
      inUser = false;
      continue;
    }
    if (inUser) buf.push(line3);
  }
  if (inUser && buf.length > 0) out.push(buf.join("\n").trim());
  return out.filter((s) => s.length > 0);
}
function scoreText(joinedLower, userTextLen, totalLen) {
  if (!joinedLower) return 0;
  const lower = joinedLower.toLowerCase();
  let categoryHits = 0;
  let totalHits = 0;
  for (const keywords of Object.values(SIGNAL_CATEGORIES)) {
    const hits = keywords.filter((kw) => lower.includes(kw)).length;
    if (hits > 0) {
      categoryHits++;
      totalHits += hits;
    }
  }
  if (categoryHits < 2) return 0.1;
  const userRatio = userTextLen / Math.max(totalLen, 1);
  const score = categoryHits / 5 * 0.4 + totalHits / 15 * 0.3 + userRatio * 0.3;
  return Math.min(1, score);
}
var SIGNAL_CATEGORIES;
var init_session_signal = __esm({
  "src/_shared/digest/session-signal.ts"() {
    "use strict";
    SIGNAL_CATEGORIES = {
      debugging: ["bug", "error", "fix", "debug", "root cause", "traceback", "broken", "\u95EE\u9898", "\u4FEE\u590D"],
      architecture: ["architecture", "design", "pattern", "trade-off", "decision", "approach", "\u67B6\u6784", "\u8BBE\u8BA1"],
      discovery: ["learned", "discovered", "insight", "gotcha", "trap", "pitfall", "trick", "\u53D1\u73B0", "\u9677\u9631", "\u5173\u952E"],
      reasoning: ["because", "instead of", "rather than", "why", "the reason", "\u539F\u56E0", "\u6240\u4EE5", "\u56E0\u4E3A"],
      evaluation: ["review", "evaluate", "score", "verdict", "assessment", "\u8BC4\u4F30", "\u5BA1\u67E5"]
    };
  }
});

// src/_shared/slug.ts
function deriveSlug(firstUserMessage) {
  const collapsed = firstUserMessage.trim().replace(/\s+/g, " ");
  const display = collapsed.slice(0, 120) || "untitled";
  let slug = collapsed.replace(UNSAFE, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  slug = slug.slice(0, 60);
  if (!slug) slug = "untitled";
  return { slug, display };
}
function projectSlugFromPath(cwdOrPath) {
  if (!cwdOrPath || cwdOrPath === "/") return "root";
  const parts = cwdOrPath.split(/[/\\]/).filter((part) => part && !/^[A-Za-z]:$/.test(part));
  if (parts.length === 0) return "root";
  if (parts.length === 1) return parts[0];
  const last2 = parts[parts.length - 1];
  const parent = parts[parts.length - 2];
  if (parent === "Users" || parent === "home") return "home";
  return `${parent}-${last2}`;
}
var UNSAFE;
var init_slug = __esm({
  "src/_shared/slug.ts"() {
    "use strict";
    UNSAFE = /[\\/:*?"<>|\s.,;!()[\]{}@#$%^&+=`~]+/g;
  }
});

// node_modules/ms/index.js
var require_ms = __commonJS({
  "node_modules/ms/index.js"(exports, module) {
    var s = 1e3;
    var m = s * 60;
    var h2 = m * 60;
    var d = h2 * 24;
    var w = d * 7;
    var y2 = d * 365.25;
    module.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0) {
        return parse(val);
      } else if (type === "number" && isFinite(val)) {
        return options.long ? fmtLong(val) : fmtShort(val);
      }
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse(str2) {
      str2 = String(str2);
      if (str2.length > 100) {
        return;
      }
      var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
        str2
      );
      if (!match) {
        return;
      }
      var n = parseFloat(match[1]);
      var type = (match[2] || "ms").toLowerCase();
      switch (type) {
        case "years":
        case "year":
        case "yrs":
        case "yr":
        case "y":
          return n * y2;
        case "weeks":
        case "week":
        case "w":
          return n * w;
        case "days":
        case "day":
        case "d":
          return n * d;
        case "hours":
        case "hour":
        case "hrs":
        case "hr":
        case "h":
          return n * h2;
        case "minutes":
        case "minute":
        case "mins":
        case "min":
        case "m":
          return n * m;
        case "seconds":
        case "second":
        case "secs":
        case "sec":
        case "s":
          return n * s;
        case "milliseconds":
        case "millisecond":
        case "msecs":
        case "msec":
        case "ms":
          return n;
        default:
          return void 0;
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return Math.round(ms / d) + "d";
      }
      if (msAbs >= h2) {
        return Math.round(ms / h2) + "h";
      }
      if (msAbs >= m) {
        return Math.round(ms / m) + "m";
      }
      if (msAbs >= s) {
        return Math.round(ms / s) + "s";
      }
      return ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return plural(ms, msAbs, d, "day");
      }
      if (msAbs >= h2) {
        return plural(ms, msAbs, h2, "hour");
      }
      if (msAbs >= m) {
        return plural(ms, msAbs, m, "minute");
      }
      if (msAbs >= s) {
        return plural(ms, msAbs, s, "second");
      }
      return ms + " ms";
    }
    function plural(ms, msAbs, n, name) {
      var isPlural = msAbs >= n * 1.5;
      return Math.round(ms / n) + " " + name + (isPlural ? "s" : "");
    }
  }
});

// node_modules/debug/src/common.js
var require_common = __commonJS({
  "node_modules/debug/src/common.js"(exports, module) {
    function setup(env2) {
      createDebug.debug = createDebug;
      createDebug.default = createDebug;
      createDebug.coerce = coerce2;
      createDebug.disable = disable;
      createDebug.enable = enable;
      createDebug.enabled = enabled;
      createDebug.humanize = require_ms();
      createDebug.destroy = destroy;
      Object.keys(env2).forEach((key) => {
        createDebug[key] = env2[key];
      });
      createDebug.names = [];
      createDebug.skips = [];
      createDebug.formatters = {};
      function selectColor(namespace) {
        let hash = 0;
        for (let i2 = 0; i2 < namespace.length; i2++) {
          hash = (hash << 5) - hash + namespace.charCodeAt(i2);
          hash |= 0;
        }
        return createDebug.colors[Math.abs(hash) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime;
        let enableOverride = null;
        let namespacesCache;
        let enabledCache;
        function debug2(...args) {
          if (!debug2.enabled) {
            return;
          }
          const self = debug2;
          const curr = Number(/* @__PURE__ */ new Date());
          const ms = curr - (prevTime || curr);
          self.diff = ms;
          self.prev = prevTime;
          self.curr = curr;
          prevTime = curr;
          args[0] = createDebug.coerce(args[0]);
          if (typeof args[0] !== "string") {
            args.unshift("%O");
          }
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%") {
              return "%";
            }
            index++;
            const formatter = createDebug.formatters[format];
            if (typeof formatter === "function") {
              const val = args[index];
              match = formatter.call(self, val);
              args.splice(index, 1);
              index--;
            }
            return match;
          });
          createDebug.formatArgs.call(self, args);
          const logFn = self.log || createDebug.log;
          logFn.apply(self, args);
        }
        debug2.namespace = namespace;
        debug2.useColors = createDebug.useColors();
        debug2.color = createDebug.selectColor(namespace);
        debug2.extend = extend;
        debug2.destroy = createDebug.destroy;
        Object.defineProperty(debug2, "enabled", {
          enumerable: true,
          configurable: false,
          get: () => {
            if (enableOverride !== null) {
              return enableOverride;
            }
            if (namespacesCache !== createDebug.namespaces) {
              namespacesCache = createDebug.namespaces;
              enabledCache = createDebug.enabled(namespace);
            }
            return enabledCache;
          },
          set: (v) => {
            enableOverride = v;
          }
        });
        if (typeof createDebug.init === "function") {
          createDebug.init(debug2);
        }
        return debug2;
      }
      function extend(namespace, delimiter) {
        const newDebug = createDebug(this.namespace + (typeof delimiter === "undefined" ? ":" : delimiter) + namespace);
        newDebug.log = this.log;
        return newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces);
        createDebug.namespaces = namespaces;
        createDebug.names = [];
        createDebug.skips = [];
        const split = (typeof namespaces === "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (const ns of split) {
          if (ns[0] === "-") {
            createDebug.skips.push(ns.slice(1));
          } else {
            createDebug.names.push(ns);
          }
        }
      }
      function matchesTemplate(search, template) {
        let searchIndex = 0;
        let templateIndex = 0;
        let starIndex = -1;
        let matchIndex = 0;
        while (searchIndex < search.length) {
          if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*")) {
            if (template[templateIndex] === "*") {
              starIndex = templateIndex;
              matchIndex = searchIndex;
              templateIndex++;
            } else {
              searchIndex++;
              templateIndex++;
            }
          } else if (starIndex !== -1) {
            templateIndex = starIndex + 1;
            matchIndex++;
            searchIndex = matchIndex;
          } else {
            return false;
          }
        }
        while (templateIndex < template.length && template[templateIndex] === "*") {
          templateIndex++;
        }
        return templateIndex === template.length;
      }
      function disable() {
        const namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        createDebug.enable("");
        return namespaces;
      }
      function enabled(name) {
        for (const skip of createDebug.skips) {
          if (matchesTemplate(name, skip)) {
            return false;
          }
        }
        for (const ns of createDebug.names) {
          if (matchesTemplate(name, ns)) {
            return true;
          }
        }
        return false;
      }
      function coerce2(val) {
        if (val instanceof Error) {
          return val.stack || val.message;
        }
        return val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      createDebug.enable(createDebug.load());
      return createDebug;
    }
    module.exports = setup;
  }
});

// node_modules/debug/src/browser.js
var require_browser = __commonJS({
  "node_modules/debug/src/browser.js"(exports, module) {
    exports.formatArgs = formatArgs;
    exports.save = save;
    exports.load = load;
    exports.useColors = useColors;
    exports.storage = localstorage();
    exports.destroy = /* @__PURE__ */ (() => {
      let warned = false;
      return () => {
        if (!warned) {
          warned = true;
          console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
        }
      };
    })();
    exports.colors = [
      "#0000CC",
      "#0000FF",
      "#0033CC",
      "#0033FF",
      "#0066CC",
      "#0066FF",
      "#0099CC",
      "#0099FF",
      "#00CC00",
      "#00CC33",
      "#00CC66",
      "#00CC99",
      "#00CCCC",
      "#00CCFF",
      "#3300CC",
      "#3300FF",
      "#3333CC",
      "#3333FF",
      "#3366CC",
      "#3366FF",
      "#3399CC",
      "#3399FF",
      "#33CC00",
      "#33CC33",
      "#33CC66",
      "#33CC99",
      "#33CCCC",
      "#33CCFF",
      "#6600CC",
      "#6600FF",
      "#6633CC",
      "#6633FF",
      "#66CC00",
      "#66CC33",
      "#9900CC",
      "#9900FF",
      "#9933CC",
      "#9933FF",
      "#99CC00",
      "#99CC33",
      "#CC0000",
      "#CC0033",
      "#CC0066",
      "#CC0099",
      "#CC00CC",
      "#CC00FF",
      "#CC3300",
      "#CC3333",
      "#CC3366",
      "#CC3399",
      "#CC33CC",
      "#CC33FF",
      "#CC6600",
      "#CC6633",
      "#CC9900",
      "#CC9933",
      "#CCCC00",
      "#CCCC33",
      "#FF0000",
      "#FF0033",
      "#FF0066",
      "#FF0099",
      "#FF00CC",
      "#FF00FF",
      "#FF3300",
      "#FF3333",
      "#FF3366",
      "#FF3399",
      "#FF33CC",
      "#FF33FF",
      "#FF6600",
      "#FF6633",
      "#FF9900",
      "#FF9933",
      "#FFCC00",
      "#FFCC33"
    ];
    function useColors() {
      if (typeof window !== "undefined" && window.process && (window.process.type === "renderer" || window.process.__nwjs)) {
        return true;
      }
      if (typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/)) {
        return false;
      }
      let m;
      return typeof document !== "undefined" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window !== "undefined" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator !== "undefined" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function formatArgs(args) {
      args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module.exports.humanize(this.diff);
      if (!this.useColors) {
        return;
      }
      const c3 = "color: " + this.color;
      args.splice(1, 0, c3, "color: inherit");
      let index = 0;
      let lastC = 0;
      args[0].replace(/%[a-zA-Z%]/g, (match) => {
        if (match === "%%") {
          return;
        }
        index++;
        if (match === "%c") {
          lastC = index;
        }
      });
      args.splice(lastC, 0, c3);
    }
    exports.log = console.debug || console.log || (() => {
    });
    function save(namespaces) {
      try {
        if (namespaces) {
          exports.storage.setItem("debug", namespaces);
        } else {
          exports.storage.removeItem("debug");
        }
      } catch (error) {
      }
    }
    function load() {
      let r2;
      try {
        r2 = exports.storage.getItem("debug") || exports.storage.getItem("DEBUG");
      } catch (error) {
      }
      if (!r2 && typeof process !== "undefined" && "env" in process) {
        r2 = process.env.DEBUG;
      }
      return r2;
    }
    function localstorage() {
      try {
        return localStorage;
      } catch (error) {
      }
    }
    module.exports = require_common()(exports);
    var { formatters } = module.exports;
    formatters.j = function(v) {
      try {
        return JSON.stringify(v);
      } catch (error) {
        return "[UnexpectedJSONParseError]: " + error.message;
      }
    };
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports, module) {
    var tty2 = __require("tty");
    var util2 = __require("util");
    exports.init = init;
    exports.log = log;
    exports.formatArgs = formatArgs;
    exports.save = save;
    exports.load = load;
    exports.useColors = useColors;
    exports.destroy = util2.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    );
    exports.colors = [6, 2, 3, 4, 5, 1];
    try {
      const supportsColor2 = __require("supports-color");
      if (supportsColor2 && (supportsColor2.stderr || supportsColor2).level >= 2) {
        exports.colors = [
          20,
          21,
          26,
          27,
          32,
          33,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          56,
          57,
          62,
          63,
          68,
          69,
          74,
          75,
          76,
          77,
          78,
          79,
          80,
          81,
          92,
          93,
          98,
          99,
          112,
          113,
          128,
          129,
          134,
          135,
          148,
          149,
          160,
          161,
          162,
          163,
          164,
          165,
          166,
          167,
          168,
          169,
          170,
          171,
          172,
          173,
          178,
          179,
          184,
          185,
          196,
          197,
          198,
          199,
          200,
          201,
          202,
          203,
          204,
          205,
          206,
          207,
          208,
          209,
          214,
          215,
          220,
          221
        ];
      }
    } catch (error) {
    }
    exports.inspectOpts = Object.keys(process.env).filter((key) => {
      return /^debug_/i.test(key);
    }).reduce((obj, key) => {
      const prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_2, k2) => {
        return k2.toUpperCase();
      });
      let val = process.env[key];
      if (/^(yes|on|true|enabled)$/i.test(val)) {
        val = true;
      } else if (/^(no|off|false|disabled)$/i.test(val)) {
        val = false;
      } else if (val === "null") {
        val = null;
      } else {
        val = Number(val);
      }
      obj[prop] = val;
      return obj;
    }, {});
    function useColors() {
      return "colors" in exports.inspectOpts ? Boolean(exports.inspectOpts.colors) : tty2.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      const { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        const c3 = this.color;
        const colorCode = "\x1B[3" + (c3 < 8 ? c3 : "8;5;" + c3);
        const prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split("\n").join("\n" + prefix);
        args.push(colorCode + "m+" + module.exports.humanize(this.diff) + "\x1B[0m");
      } else {
        args[0] = getDate() + name + " " + args[0];
      }
    }
    function getDate() {
      if (exports.inspectOpts.hideDate) {
        return "";
      }
      return (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util2.formatWithOptions(exports.inspectOpts, ...args) + "\n");
    }
    function save(namespaces) {
      if (namespaces) {
        process.env.DEBUG = namespaces;
      } else {
        delete process.env.DEBUG;
      }
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug2) {
      debug2.inspectOpts = {};
      const keys = Object.keys(exports.inspectOpts);
      for (let i2 = 0; i2 < keys.length; i2++) {
        debug2.inspectOpts[keys[i2]] = exports.inspectOpts[keys[i2]];
      }
    }
    module.exports = require_common()(exports);
    var { formatters } = module.exports;
    formatters.o = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util2.inspect(v, this.inspectOpts).split("\n").map((str2) => str2.trim()).join(" ");
    };
    formatters.O = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util2.inspect(v, this.inspectOpts);
    };
  }
});

// node_modules/debug/src/index.js
var require_src = __commonJS({
  "node_modules/debug/src/index.js"(exports, module) {
    if (typeof process === "undefined" || process.type === "renderer" || process.browser === true || process.__nwjs) {
      module.exports = require_browser();
    } else {
      module.exports = require_node();
    }
  }
});

// node_modules/@kwsites/file-exists/dist/src/index.js
var require_src2 = __commonJS({
  "node_modules/@kwsites/file-exists/dist/src/index.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    var fs_1 = __require("fs");
    var debug_1 = __importDefault(require_src());
    var log = debug_1.default("@kwsites/file-exists");
    function check(path, isFile, isDirectory) {
      log(`checking %s`, path);
      try {
        const stat = fs_1.statSync(path);
        if (stat.isFile() && isFile) {
          log(`[OK] path represents a file`);
          return true;
        }
        if (stat.isDirectory() && isDirectory) {
          log(`[OK] path represents a directory`);
          return true;
        }
        log(`[FAIL] path represents something other than a file or directory`);
        return false;
      } catch (e) {
        if (e.code === "ENOENT") {
          log(`[FAIL] path is not accessible: %o`, e);
          return false;
        }
        log(`[FATAL] %o`, e);
        throw e;
      }
    }
    function exists2(path, type = exports.READABLE) {
      return check(path, (type & exports.FILE) > 0, (type & exports.FOLDER) > 0);
    }
    exports.exists = exists2;
    exports.FILE = 1;
    exports.FOLDER = 2;
    exports.READABLE = exports.FILE + exports.FOLDER;
  }
});

// node_modules/@kwsites/file-exists/dist/index.js
var require_dist = __commonJS({
  "node_modules/@kwsites/file-exists/dist/index.js"(exports) {
    "use strict";
    function __export3(m) {
      for (var p2 in m) if (!exports.hasOwnProperty(p2)) exports[p2] = m[p2];
    }
    Object.defineProperty(exports, "__esModule", { value: true });
    __export3(require_src2());
  }
});

// node_modules/@simple-git/args-pathspec/dist/index.mjs
function c(...n) {
  const e = new String(n);
  return t.set(e, n), e;
}
function r(n) {
  return n instanceof String && t.has(n);
}
function o(n) {
  return t.get(n) ?? [];
}
var t;
var init_dist = __esm({
  "node_modules/@simple-git/args-pathspec/dist/index.mjs"() {
    t = /* @__PURE__ */ new WeakMap();
  }
});

// node_modules/@kwsites/promise-deferred/dist/index.js
var require_dist2 = __commonJS({
  "node_modules/@kwsites/promise-deferred/dist/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.createDeferred = exports.deferred = void 0;
    function deferred2() {
      let done;
      let fail;
      let status = "pending";
      const promise = new Promise((_done, _fail) => {
        done = _done;
        fail = _fail;
      });
      return {
        promise,
        done(result) {
          if (status === "pending") {
            status = "resolved";
            done(result);
          }
        },
        fail(error) {
          if (status === "pending") {
            status = "rejected";
            fail(error);
          }
        },
        get fulfilled() {
          return status !== "pending";
        },
        get status() {
          return status;
        }
      };
    }
    exports.deferred = deferred2;
    exports.createDeferred = deferred2;
    exports.default = deferred2;
  }
});

// node_modules/@simple-git/argv-parser/dist/index.mjs
function* U(e, t2) {
  const n = t2 === "global";
  for (const o2 of e)
    o2.isGlobal === n && (yield o2);
}
function F(e, t2) {
  for (const { name: o2 } of U(e, "task")) {
    if (k.has(o2))
      return p(true, t2);
    if (S.has(o2))
      return p(false, t2);
  }
  const n = t2.at(0)?.toLowerCase();
  return n === void 0 ? null : P.has(n) ? p(true, t2.slice(1)) : E.has(n) ? p(false, t2.slice(1)) : t2.length === 1 ? p(false, t2) : p(true, t2);
}
function p(e = false, t2 = []) {
  const n = t2.at(0)?.toLowerCase();
  return n === void 0 ? null : {
    isWrite: e,
    isRead: !e,
    key: n,
    value: t2.at(1)
  };
}
function A(e, t2) {
  return t2.isWrite && t2.value !== void 0 ? { key: t2.key, value: t2.value, scope: e } : { key: t2.key, scope: e };
}
function M(e) {
  const t2 = e?.indexOf("=") || -1;
  return !e || t2 < 0 ? null : {
    key: e.slice(0, t2).trim().toLowerCase(),
    value: e.slice(t2 + 1)
  };
}
function N(e) {
  for (const { name: t2 } of U(e, "task"))
    switch (t2) {
      case "--global":
        return "global";
      case "--system":
        return "system";
      case "--worktree":
        return "worktree";
      case "--local":
        return "local";
      case "--file":
      case "-f":
        return "file";
    }
  return "local";
}
function G({ name: e }) {
  if (e === "-c" || e === "--config")
    return "inline";
  if (e === "--config-env")
    return "env";
}
function* O(e) {
  for (const t2 of e) {
    const n = G(t2), o2 = n && M(t2.value);
    o2 && (yield {
      ...o2,
      scope: n
    });
  }
}
function L(e, t2, n) {
  const o2 = {
    read: [],
    write: [...O(t2)]
  };
  return e === "config" && $(
    o2,
    N(t2),
    F(t2, n)
  ), o2;
}
function $(e, t2, n) {
  if (n === null)
    return;
  const o2 = A(t2, n);
  n.isWrite ? e.write.push(o2) : e.read.push(o2);
}
function I(e) {
  const t2 = R[e ?? ""] ?? T;
  return {
    short: new Map([...x.short.entries(), ...t2.short.entries()]),
    long: t2.long
  };
}
function b(e, t2 = D) {
  if (e.startsWith("--")) {
    const n = e.indexOf("=");
    if (n > 2)
      return [{ name: e.slice(0, n), value: e.slice(n + 1), needsNext: false }];
    const o2 = e.slice(2);
    return [{ name: e, needsNext: t2.long.has(o2) }];
  }
  if (e.length === 2) {
    const n = e.charAt(1), o2 = t2.short.get(n);
    return [{ name: e, needsNext: o2 === true }];
  }
  return W(e, t2.short);
}
function W(e, t2) {
  const n = e.slice(1).split(""), o2 = [];
  for (let s = 0; s < n.length; s++) {
    const r2 = n[s], l = t2.get(r2);
    if (l === void 0)
      return [{ name: e, needsNext: false }];
    if (l) {
      const a = n.slice(s + 1).join("");
      if (a && ![...a].every((w) => t2.has(w)))
        return o2.push({ name: `-${r2}`, value: a, needsNext: false }), o2;
    }
    o2.push({ name: `-${r2}`, needsNext: l });
  }
  return o2;
}
function j(e, t2 = []) {
  let n = 0;
  for (; n < e.length; ) {
    const o2 = String(e[n]);
    if (!o2.startsWith("-") || o2.length < 2) break;
    const s = b(o2);
    let r2 = n + 1;
    for (const l of s) {
      const a = {
        name: l.name,
        value: l.value,
        absorbedNext: false,
        isGlobal: true
      };
      l.needsNext && a.value === void 0 && r2 < e.length && (a.value = String(e[r2]), a.absorbedNext = true, r2++), t2.push(a);
    }
    n = r2;
  }
  return { flags: t2, taskIndex: n };
}
function B(e, t2, n = []) {
  const o2 = I(t2), s = [], r2 = [];
  let l = 0;
  for (; l < e.length; ) {
    const a = e[l];
    if (r(a)) {
      r2.push(...o(a)), l++;
      continue;
    }
    const f = String(a);
    if (f === "--") {
      for (let g = l + 1; g < e.length; g++) {
        const u = e[g];
        r(u) ? r2.push(...o(u)) : r2.push(String(u));
      }
      break;
    }
    if (!f.startsWith("-") || f.length < 2) {
      s.push(f), l++;
      continue;
    }
    const w = b(f, o2);
    let d = l + 1;
    for (const g of w) {
      const u = {
        name: g.name,
        value: g.value,
        absorbedNext: false,
        isGlobal: false
      };
      g.needsNext && u.value === void 0 && d < e.length && !r(e[d]) && (u.value = String(e[d]), u.absorbedNext = true, d++), n.push(u);
    }
    l = d;
  }
  return { flags: n, positionals: s, pathspecs: r2 };
}
function* V({
  write: e
}) {
  for (const t2 of e)
    for (const n of q) {
      const o2 = n(t2.key);
      o2 && (yield o2);
    }
}
function c2(e, t2, n = String(e)) {
  const o2 = typeof e == "string" ? new RegExp(`\\s*${e.toLowerCase()}`) : e;
  return function(r2) {
    if (o2.test(r2))
      return {
        category: t2,
        message: `Configuring ${n} is not permitted without enabling ${t2}`
      };
  };
}
function i(e, t2) {
  const n = new RegExp(`\\s*${e.toLowerCase().replace(/\./g, "(..+)?.")}`);
  return c2(n, t2, e);
}
function* K(e, t2) {
  for (const n of t2)
    for (const o2 of H) {
      const s = o2(e, n.name);
      s && (yield s);
    }
}
function h(e, t2, n, o2 = String(t2)) {
  const s = typeof t2 == "string" ? new RegExp(`\\s*${t2.toLowerCase()}`) : t2, r2 = `Use of ${e ? `${e} with option ` : ""}${o2} is not permitted without enabling ${n}`;
  return function(a, f) {
    if ((!e || a === e) && s.test(f))
      return {
        category: n,
        message: r2
      };
  };
}
function C(e, t2, n) {
  return [...K(e, t2), ...V(n)];
}
function Y(...e) {
  const { flags: t2, taskIndex: n } = j(e), o2 = n < e.length ? String(e[n]).toLowerCase() : null, s = o2 !== null ? e.slice(n + 1) : [], { positionals: r2, pathspecs: l } = B(s, o2, t2), a = L(o2, t2, r2);
  return {
    task: o2,
    flags: t2.map(J),
    paths: l,
    config: a,
    vulnerabilities: z(C(o2, t2, a))
  };
}
function z(e) {
  return Object.defineProperty(e, "vulnerabilities", {
    value: e
  });
}
function J({ value: e, name: t2 }) {
  return e !== void 0 ? { name: t2, value: e } : { name: t2 };
}
function* Q(e) {
  const t2 = parseInt(e.git_config_count ?? "0", 10);
  for (let n = 0; n < t2; n++) {
    const o2 = e[`git_config_key_${n}`], s = e[`git_config_value_${n}`];
    o2 !== void 0 && (yield { key: o2.toLowerCase().trim(), value: s, scope: "env" });
  }
}
function* X(e) {
  for (const t2 of Object.keys(e))
    if (_(t2)) {
      const n = y[t2];
      yield {
        category: n,
        message: `Use of "${t2.toUpperCase()}" is not permitted without enabling ${n}`
      };
    }
}
function _(e) {
  return Object.hasOwn(y, e);
}
function Z(e) {
  const t2 = {};
  for (const [n, o2] of Object.entries(e)) {
    const s = n.toLowerCase().trim();
    (_(s) || s.startsWith("git")) && (t2[s] = String(o2));
  }
  return t2;
}
function ee(e) {
  const t2 = Z(e), n = {
    read: [],
    write: [...Q(t2)]
  }, o2 = [
    ...X(t2),
    ...C(null, [], n)
  ];
  return {
    config: n,
    vulnerabilities: o2
  };
}
function ne(e, t2) {
  return [...Y(...e).vulnerabilities, ...ee(t2).vulnerabilities];
}
var k, S, P, E, x, D, R, T, q, H, y;
var init_dist2 = __esm({
  "node_modules/@simple-git/argv-parser/dist/index.mjs"() {
    init_dist();
    k = /* @__PURE__ */ new Set([
      "--add",
      "--edit",
      "--remove-section",
      "--rename-section",
      "--replace-all",
      "--unset",
      "--unset-all",
      "-e"
    ]);
    S = /* @__PURE__ */ new Set([
      "--get",
      "--get-all",
      "--get-color",
      "--get-colorbool",
      "--get-regexp",
      "--get-urlmatch",
      "--list",
      "-l"
    ]);
    P = /* @__PURE__ */ new Set([
      "edit",
      "remove-section",
      "rename-section",
      "set",
      "unset"
    ]);
    E = /* @__PURE__ */ new Set(["get", "get-color", "get-colorbool", "list"]);
    x = {
      short: /* @__PURE__ */ new Map([
        ["c", true]
        //  -c <k=v>    set config key for this invocation
      ])
    };
    D = {
      short: new Map([
        ["C", true],
        //  -C <path>   change working directory
        ["P", false],
        // -P          no pager (alias for --no-pager)
        ["h", false],
        // -h          help
        ["p", false],
        // -p          paginate
        ["v", false],
        // -v          version
        ...x.short.entries()
      ]),
      long: /* @__PURE__ */ new Set([
        "attr-source",
        "config-env",
        "exec-path",
        "git-dir",
        "list-cmds",
        "namespace",
        "super-prefix",
        "work-tree"
      ])
    };
    R = {
      clone: {
        short: /* @__PURE__ */ new Map([
          ["b", true],
          // -b <branch>
          ["j", true],
          // -j <n>          parallel jobs
          ["l", false],
          // -l local
          ["n", false],
          // -n no-checkout
          ["o", true],
          // -o <name>       remote name
          ["q", false],
          // -q quiet
          ["s", false],
          // -s shared
          ["u", true]
          // -u <upload-pack>
        ]),
        long: /* @__PURE__ */ new Set(["branch", "config", "jobs", "origin", "upload-pack", "u", "template"])
      },
      commit: {
        short: /* @__PURE__ */ new Map([
          ["C", true],
          // -C <commit>  reuse message
          ["F", true],
          // -F <file>    read message from file
          ["c", true],
          // -c <commit>  reedit message
          ["m", true],
          // -m <msg>
          ["t", true]
          // -t <template>
        ]),
        long: /* @__PURE__ */ new Set(["file", "message", "reedit-message", "reuse-message", "template"])
      },
      config: {
        short: /* @__PURE__ */ new Map([
          ["e", false],
          // -e  open editor
          ["f", true],
          //  -f <file>
          ["l", false]
          // -l  list
        ]),
        long: /* @__PURE__ */ new Set(["blob", "comment", "default", "file", "type", "value"])
      },
      fetch: {
        short: /* @__PURE__ */ new Map(),
        long: /* @__PURE__ */ new Set(["upload-pack"])
      },
      init: {
        short: /* @__PURE__ */ new Map(),
        long: /* @__PURE__ */ new Set(["template"])
      },
      pull: {
        short: /* @__PURE__ */ new Map(),
        long: /* @__PURE__ */ new Set(["upload-pack"])
      },
      push: {
        short: /* @__PURE__ */ new Map(),
        long: /* @__PURE__ */ new Set(["exec", "receive-pack"])
      }
    };
    T = { short: /* @__PURE__ */ new Map(), long: /* @__PURE__ */ new Set() };
    q = [
      c2("alias", "allowUnsafeAlias"),
      c2("core.askPass", "allowUnsafeAskPass"),
      c2("core.editor", "allowUnsafeEditor"),
      c2("core.fsmonitor", "allowUnsafeFsMonitor"),
      c2("core.gitProxy", "allowUnsafeGitProxy"),
      c2("core.hooksPath", "allowUnsafeHooksPath"),
      c2("core.pager", "allowUnsafePager"),
      c2("core.sshCommand", "allowUnsafeSshCommand"),
      i("credential.helper", "allowUnsafeCredentialHelper"),
      i("diff.command", "allowUnsafeDiffExternal"),
      c2("diff.external", "allowUnsafeDiffExternal"),
      i("diff.textconv", "allowUnsafeDiffTextConv"),
      i("filter.clean", "allowUnsafeFilter"),
      i("filter.smudge", "allowUnsafeFilter"),
      i("gpg.program", "allowUnsafeGpgProgram"),
      c2("init.templateDir", "allowUnsafeTemplateDir"),
      i("merge.driver", "allowUnsafeMergeDriver"),
      i("mergetool.path", "allowUnsafeMergeDriver"),
      i("mergetool.cmd", "allowUnsafeMergeDriver"),
      i("protocol.allow", "allowUnsafeProtocolOverride"),
      i("remote.receivepack", "allowUnsafePack"),
      i("remote.uploadpack", "allowUnsafePack"),
      c2("sequence.editor", "allowUnsafeEditor")
    ];
    H = [
      h(
        null,
        /--(upload|receive)-pack/,
        "allowUnsafePack",
        "--upload-pack or --receive-pack"
      ),
      h("clone", /^-\w*u/, "allowUnsafePack"),
      h("clone", "--u", "allowUnsafePack"),
      h("push", "--exec", "allowUnsafePack"),
      h(null, "--template", "allowUnsafeTemplateDir")
    ];
    y = {
      editor: "allowUnsafeEditor",
      git_askpass: "allowUnsafeAskPass",
      git_config_global: "allowUnsafeConfigPaths",
      git_config_system: "allowUnsafeConfigPaths",
      git_config_count: "allowUnsafeConfigEnvCount",
      git_config: "allowUnsafeConfigPaths",
      git_editor: "allowUnsafeEditor",
      git_exec_path: "allowUnsafeConfigPaths",
      git_external_diff: "allowUnsafeDiffExternal",
      git_pager: "allowUnsafePager",
      git_proxy_command: "allowUnsafeGitProxy",
      git_template_dir: "allowUnsafeTemplateDir",
      git_sequence_editor: "allowUnsafeEditor",
      git_ssh: "allowUnsafeSshCommand",
      git_ssh_command: "allowUnsafeSshCommand",
      pager: "allowUnsafePager",
      prefix: "allowUnsafeConfigPaths",
      ssh_askpass: "allowUnsafeAskPass"
    };
  }
});

// node_modules/simple-git/dist/esm/index.js
import { spawn } from "child_process";
import { normalize } from "node:path";
import { EventEmitter } from "node:events";
function asFunction(source) {
  if (typeof source !== "function") {
    return NOOP;
  }
  return source;
}
function isUserFunction(source) {
  return typeof source === "function" && source !== NOOP;
}
function splitOn(input, char) {
  const index = input.indexOf(char);
  if (index <= 0) {
    return [input, ""];
  }
  return [input.substr(0, index), input.substr(index + 1)];
}
function first(input, offset = 0) {
  return isArrayLike(input) && input.length > offset ? input[offset] : void 0;
}
function last(input, offset = 0) {
  if (isArrayLike(input) && input.length > offset) {
    return input[input.length - 1 - offset];
  }
}
function isArrayLike(input) {
  return filterHasLength(input);
}
function toLinesWithContent(input = "", trimmed2 = true, separator = "\n") {
  return input.split(separator).reduce((output, line3) => {
    const lineContent = trimmed2 ? line3.trim() : line3;
    if (lineContent) {
      output.push(lineContent);
    }
    return output;
  }, []);
}
function forEachLineWithContent(input, callback) {
  return toLinesWithContent(input, true).map((line3) => callback(line3));
}
function folderExists(path) {
  return (0, import_file_exists.exists)(path, import_file_exists.FOLDER);
}
function append(target, item) {
  if (Array.isArray(target)) {
    if (!target.includes(item)) {
      target.push(item);
    }
  } else {
    target.add(item);
  }
  return item;
}
function including(target, item) {
  if (Array.isArray(target) && !target.includes(item)) {
    target.push(item);
  }
  return target;
}
function remove(target, item) {
  if (Array.isArray(target)) {
    const index = target.indexOf(item);
    if (index >= 0) {
      target.splice(index, 1);
    }
  } else {
    target.delete(item);
  }
  return item;
}
function asArray(source) {
  return Array.isArray(source) ? source : [source];
}
function asCamelCase(str2) {
  return str2.replace(/[\s-]+(.)/g, (_all, chr) => {
    return chr.toUpperCase();
  });
}
function asStringArray(source) {
  return asArray(source).map((item) => {
    return item instanceof String ? item : String(item);
  });
}
function asNumber(source, onNaN = 0) {
  if (source == null) {
    return onNaN;
  }
  const num3 = parseInt(source, 10);
  return Number.isNaN(num3) ? onNaN : num3;
}
function prefixedArray(input, prefix) {
  const output = [];
  for (let i2 = 0, max = input.length; i2 < max; i2++) {
    output.push(prefix, input[i2]);
  }
  return output;
}
function bufferToString(input) {
  return (Array.isArray(input) ? Buffer.concat(input) : input).toString("utf-8");
}
function pick(source, properties) {
  const out = {};
  properties.forEach((key) => {
    if (source[key] !== void 0) {
      out[key] = source[key];
    }
  });
  return out;
}
function delay(duration = 0) {
  return new Promise((done) => setTimeout(done, duration));
}
function orVoid(input) {
  if (input === false) {
    return void 0;
  }
  return input;
}
function filterType(input, filter, def) {
  if (filter(input)) {
    return input;
  }
  return arguments.length > 2 ? def : void 0;
}
function filterPrimitives(input, omit) {
  const type = r(input) ? "string" : typeof input;
  return /number|string|boolean/.test(type) && (!omit || !omit.includes(type));
}
function filterPlainObject(input) {
  return !!input && objectToString(input) === "[object Object]";
}
function filterFunction(input) {
  return typeof input === "function";
}
function useMatchesDefault() {
  throw new Error(`LineParser:useMatches not implemented`);
}
function createInstanceConfig(...options) {
  const baseDir = process.cwd();
  const config = Object.assign(
    { baseDir, ...defaultOptions },
    ...options.filter((o2) => typeof o2 === "object" && o2)
  );
  config.baseDir = config.baseDir || baseDir;
  config.trimmed = config.trimmed === true;
  return config;
}
function appendTaskOptions(options, commands = []) {
  if (!filterPlainObject(options)) {
    return commands;
  }
  return Object.keys(options).reduce((commands2, key) => {
    const value = options[key];
    if (r(value)) {
      commands2.push(value);
    } else if (filterPrimitives(value, ["boolean"])) {
      commands2.push(key + "=" + value);
    } else if (Array.isArray(value)) {
      for (const v of value) {
        if (!filterPrimitives(v, ["string", "number"])) {
          commands2.push(key + "=" + v);
        }
      }
    } else {
      commands2.push(key);
    }
    return commands2;
  }, commands);
}
function getTrailingOptions(args, initialPrimitive = 0, objectOnly = false) {
  const command = [];
  for (let i2 = 0, max = initialPrimitive < 0 ? args.length : initialPrimitive; i2 < max; i2++) {
    if ("string|number".includes(typeof args[i2])) {
      command.push(String(args[i2]));
    }
  }
  appendTaskOptions(trailingOptionsArgument(args), command);
  if (!objectOnly) {
    command.push(...trailingArrayArgument(args));
  }
  return command;
}
function trailingArrayArgument(args) {
  const hasTrailingCallback = typeof last(args) === "function";
  return asStringArray(filterType(last(args, hasTrailingCallback ? 1 : 0), filterArray, []));
}
function trailingOptionsArgument(args) {
  const hasTrailingCallback = filterFunction(last(args));
  return filterType(last(args, hasTrailingCallback ? 1 : 0), filterPlainObject);
}
function trailingFunctionArgument(args, includeNoop = true) {
  const callback = asFunction(last(args));
  return includeNoop || isUserFunction(callback) ? callback : void 0;
}
function callTaskParser(parser4, streams) {
  return parser4(streams.stdOut, streams.stdErr);
}
function parseStringResponse(result, parsers12, texts, trim = true) {
  asArray(texts).forEach((text2) => {
    for (let lines = toLinesWithContent(text2, trim), i2 = 0, max = lines.length; i2 < max; i2++) {
      const line3 = (offset = 0) => {
        if (i2 + offset >= max) {
          return;
        }
        return lines[i2 + offset];
      };
      parsers12.some(({ parse }) => parse(line3, result));
    }
  });
  return result;
}
function checkIsRepoTask(action) {
  switch (action) {
    case "bare":
      return checkIsBareRepoTask();
    case "root":
      return checkIsRepoRootTask();
  }
  const commands = ["rev-parse", "--is-inside-work-tree"];
  return {
    commands,
    format: "utf-8",
    onError,
    parser
  };
}
function checkIsRepoRootTask() {
  const commands = ["rev-parse", "--git-dir"];
  return {
    commands,
    format: "utf-8",
    onError,
    parser(path) {
      return /^\.(git)?$/.test(path.trim());
    }
  };
}
function checkIsBareRepoTask() {
  const commands = ["rev-parse", "--is-bare-repository"];
  return {
    commands,
    format: "utf-8",
    onError,
    parser
  };
}
function isNotRepoMessage(error) {
  return /(Not a git repository|Kein Git-Repository)/i.test(String(error));
}
function cleanSummaryParser(dryRun, text2) {
  const summary = new CleanResponse(dryRun);
  const regexp = dryRun ? dryRunRemovalRegexp : removalRegexp;
  toLinesWithContent(text2).forEach((line3) => {
    const removed = line3.replace(regexp, "");
    summary.paths.push(removed);
    (isFolderRegexp.test(removed) ? summary.folders : summary.files).push(removed);
  });
  return summary;
}
function adhocExecTask(parser4) {
  return {
    commands: EMPTY_COMMANDS,
    format: "empty",
    parser: parser4
  };
}
function configurationErrorTask(error) {
  return {
    commands: EMPTY_COMMANDS,
    format: "empty",
    parser() {
      throw typeof error === "string" ? new TaskConfigurationError(error) : error;
    }
  };
}
function straightThroughStringTask(commands, trimmed2 = false) {
  return {
    commands,
    format: "utf-8",
    parser(text2) {
      return trimmed2 ? String(text2).trim() : text2;
    }
  };
}
function straightThroughBufferTask(commands) {
  return {
    commands,
    format: "buffer",
    parser(buffer) {
      return buffer;
    }
  };
}
function isBufferTask(task) {
  return task.format === "buffer";
}
function isEmptyTask(task) {
  return task.format === "empty" || !task.commands.length;
}
function cleanWithOptionsTask(mode, customArgs) {
  const { cleanMode, options, valid } = getCleanOptions(mode);
  if (!cleanMode) {
    return configurationErrorTask(CONFIG_ERROR_MODE_REQUIRED);
  }
  if (!valid.options) {
    return configurationErrorTask(CONFIG_ERROR_UNKNOWN_OPTION + JSON.stringify(mode));
  }
  options.push(...customArgs);
  if (options.some(isInteractiveMode)) {
    return configurationErrorTask(CONFIG_ERROR_INTERACTIVE_MODE);
  }
  return cleanTask(cleanMode, options);
}
function cleanTask(mode, customArgs) {
  const commands = ["clean", `-${mode}`, ...customArgs];
  return {
    commands,
    format: "utf-8",
    parser(text2) {
      return cleanSummaryParser(mode === "n", text2);
    }
  };
}
function isCleanOptionsArray(input) {
  return Array.isArray(input) && input.every((test) => CleanOptionValues.has(test));
}
function getCleanOptions(input) {
  let cleanMode;
  let options = [];
  let valid = { cleanMode: false, options: true };
  input.replace(/[^a-z]i/g, "").split("").forEach((char) => {
    if (isCleanMode(char)) {
      cleanMode = char;
      valid.cleanMode = true;
    } else {
      valid.options = valid.options && isKnownOption(options[options.length] = `-${char}`);
    }
  });
  return {
    cleanMode,
    options,
    valid
  };
}
function isCleanMode(cleanMode) {
  return cleanMode === "f" || cleanMode === "n";
}
function isKnownOption(option) {
  return /^-[a-z]$/i.test(option) && CleanOptionValues.has(option.charAt(1));
}
function isInteractiveMode(option) {
  if (/^-[^\-]/.test(option)) {
    return option.indexOf("i") > 0;
  }
  return option === "--interactive";
}
function configListParser(text2) {
  const config = new ConfigList();
  for (const item of configParser(text2)) {
    config.addValue(item.file, String(item.key), item.value);
  }
  return config;
}
function configGetParser(text2, key) {
  let value = null;
  const values = [];
  const scopes = /* @__PURE__ */ new Map();
  for (const item of configParser(text2, key)) {
    if (item.key !== key) {
      continue;
    }
    values.push(value = item.value);
    if (!scopes.has(item.file)) {
      scopes.set(item.file, []);
    }
    scopes.get(item.file).push(value);
  }
  return {
    key,
    paths: Array.from(scopes.keys()),
    scopes,
    value,
    values
  };
}
function configFilePath(filePath) {
  return filePath.replace(/^(file):/, "");
}
function* configParser(text2, requestedKey = null) {
  const lines = text2.split("\0");
  for (let i2 = 0, max = lines.length - 1; i2 < max; ) {
    const file = configFilePath(lines[i2++]);
    let value = lines[i2++];
    let key = requestedKey;
    if (value.includes("\n")) {
      const line3 = splitOn(value, "\n");
      key = line3[0];
      value = line3[1];
    }
    yield { file, key, value };
  }
}
function asConfigScope(scope, fallback) {
  if (typeof scope === "string" && Object.hasOwn(GitConfigScope, scope)) {
    return scope;
  }
  return fallback;
}
function addConfigTask(key, value, append2, scope) {
  const commands = ["config", `--${scope}`];
  if (append2) {
    commands.push("--add");
  }
  commands.push(key, value);
  return {
    commands,
    format: "utf-8",
    parser(text2) {
      return text2;
    }
  };
}
function getConfigTask(key, scope) {
  const commands = ["config", "--null", "--show-origin", "--get-all", key];
  if (scope) {
    commands.splice(1, 0, `--${scope}`);
  }
  return {
    commands,
    format: "utf-8",
    parser(text2) {
      return configGetParser(text2, key);
    }
  };
}
function listConfigTask(scope) {
  const commands = ["config", "--list", "--show-origin", "--null"];
  if (scope) {
    commands.push(`--${scope}`);
  }
  return {
    commands,
    format: "utf-8",
    parser(text2) {
      return configListParser(text2);
    }
  };
}
function config_default() {
  return {
    addConfig(key, value, ...rest) {
      return this._runTask(
        addConfigTask(
          key,
          value,
          rest[0] === true,
          asConfigScope(
            rest[1],
            "local"
            /* local */
          )
        ),
        trailingFunctionArgument(arguments)
      );
    },
    getConfig(key, scope) {
      return this._runTask(
        getConfigTask(key, asConfigScope(scope, void 0)),
        trailingFunctionArgument(arguments)
      );
    },
    listConfig(...rest) {
      return this._runTask(
        listConfigTask(asConfigScope(rest[0], void 0)),
        trailingFunctionArgument(arguments)
      );
    }
  };
}
function isDiffNameStatus(input) {
  return diffNameStatus.has(input);
}
function grepQueryBuilder(...params) {
  return new GrepQuery().param(...params);
}
function parseGrep(grep) {
  const paths = /* @__PURE__ */ new Set();
  const results = {};
  forEachLineWithContent(grep, (input) => {
    const [path, line3, preview] = input.split(NULL);
    paths.add(path);
    (results[path] = results[path] || []).push({
      line: asNumber(line3),
      path,
      preview
    });
  });
  return {
    paths,
    results
  };
}
function grep_default() {
  return {
    grep(searchTerm) {
      const then = trailingFunctionArgument(arguments);
      const options = getTrailingOptions(arguments);
      for (const option of disallowedOptions) {
        if (options.includes(option)) {
          return this._runTask(
            configurationErrorTask(`git.grep: use of "${option}" is not supported.`),
            then
          );
        }
      }
      if (typeof searchTerm === "string") {
        searchTerm = grepQueryBuilder().param(searchTerm);
      }
      const commands = ["grep", "--null", "-n", "--full-name", ...options, ...searchTerm];
      return this._runTask(
        {
          commands,
          format: "utf-8",
          parser(stdOut) {
            return parseGrep(stdOut);
          }
        },
        then
      );
    }
  };
}
function resetTask(mode, customArgs) {
  const commands = ["reset"];
  if (isValidResetMode(mode)) {
    commands.push(`--${mode}`);
  }
  commands.push(...customArgs);
  return straightThroughStringTask(commands);
}
function getResetMode(mode) {
  if (isValidResetMode(mode)) {
    return mode;
  }
  switch (typeof mode) {
    case "string":
    case "undefined":
      return "soft";
  }
  return;
}
function isValidResetMode(mode) {
  return typeof mode === "string" && validResetModes.includes(mode);
}
function createLog() {
  return (0, import_debug.default)("simple-git");
}
function prefixedLogger(to, prefix, forward) {
  if (!prefix || !String(prefix).replace(/\s*/, "")) {
    return !forward ? to : (message, ...args) => {
      to(message, ...args);
      forward(message, ...args);
    };
  }
  return (message, ...args) => {
    to(`%s ${message}`, prefix, ...args);
    if (forward) {
      forward(message, ...args);
    }
  };
}
function childLoggerName(name, childDebugger, { namespace: parentNamespace }) {
  if (typeof name === "string") {
    return name;
  }
  const childNamespace = childDebugger && childDebugger.namespace || "";
  if (childNamespace.startsWith(parentNamespace)) {
    return childNamespace.substr(parentNamespace.length + 1);
  }
  return childNamespace || parentNamespace;
}
function createLogger(label, verbose, initialStep, infoDebugger = createLog()) {
  const labelPrefix = label && `[${label}]` || "";
  const spawned = [];
  const debugDebugger = typeof verbose === "string" ? infoDebugger.extend(verbose) : verbose;
  const key = childLoggerName(filterType(verbose, filterString), debugDebugger, infoDebugger);
  return step(initialStep);
  function sibling(name, initial) {
    return append(
      spawned,
      createLogger(label, key.replace(/^[^:]+/, name), initial, infoDebugger)
    );
  }
  function step(phase) {
    const stepPrefix = phase && `[${phase}]` || "";
    const debug2 = debugDebugger && prefixedLogger(debugDebugger, stepPrefix) || NOOP;
    const info = prefixedLogger(infoDebugger, `${labelPrefix} ${stepPrefix}`, debug2);
    return Object.assign(debugDebugger ? debug2 : info, {
      label,
      sibling,
      info,
      step
    });
  }
}
function pluginContext(task, commands) {
  return {
    method: first(task.commands) || "",
    commands
  };
}
function onErrorReceived(target, logger) {
  return (err) => {
    logger(`[ERROR] child process exception %o`, err);
    target.push(Buffer.from(String(err.stack), "ascii"));
  };
}
function onDataReceived(target, name, logger, output) {
  return (buffer) => {
    logger(`%s received %L bytes`, name, buffer);
    output(`%B`, buffer);
    target.push(buffer);
  };
}
function taskCallback(task, response, callback = NOOP) {
  const onSuccess = (data) => {
    callback(null, data);
  };
  const onError2 = (err) => {
    if (err?.task === task) {
      callback(
        err instanceof GitResponseError ? addDeprecationNoticeToError(err) : err,
        void 0
      );
    }
  };
  response.then(onSuccess, onError2);
}
function addDeprecationNoticeToError(err) {
  let log = (name) => {
    console.warn(
      `simple-git deprecation notice: accessing GitResponseError.${name} should be GitResponseError.git.${name}, this will no longer be available in version 3`
    );
    log = NOOP;
  };
  return Object.create(err, Object.getOwnPropertyNames(err.git).reduce(descriptorReducer, {}));
  function descriptorReducer(all, name) {
    if (name in err) {
      return all;
    }
    all[name] = {
      enumerable: false,
      configurable: false,
      get() {
        log(name);
        return err.git[name];
      }
    };
    return all;
  }
}
function changeWorkingDirectoryTask(directory, root) {
  return adhocExecTask((instance) => {
    if (!folderExists(directory)) {
      throw new Error(`Git.cwd: cannot change to non-directory "${directory}"`);
    }
    return (root || instance).cwd = directory;
  });
}
function checkoutTask(args) {
  const commands = ["checkout", ...args];
  if (commands[1] === "-b" && commands.includes("-B")) {
    commands[1] = remove(commands, "-B");
  }
  return straightThroughStringTask(commands);
}
function checkout_default() {
  return {
    checkout() {
      return this._runTask(
        checkoutTask(getTrailingOptions(arguments, 1)),
        trailingFunctionArgument(arguments)
      );
    },
    checkoutBranch(branchName, startPoint) {
      return this._runTask(
        checkoutTask(["-b", branchName, startPoint, ...getTrailingOptions(arguments)]),
        trailingFunctionArgument(arguments)
      );
    },
    checkoutLocalBranch(branchName) {
      return this._runTask(
        checkoutTask(["-b", branchName, ...getTrailingOptions(arguments)]),
        trailingFunctionArgument(arguments)
      );
    }
  };
}
function countObjectsResponse() {
  return {
    count: 0,
    garbage: 0,
    inPack: 0,
    packs: 0,
    prunePackable: 0,
    size: 0,
    sizeGarbage: 0,
    sizePack: 0
  };
}
function count_objects_default() {
  return {
    countObjects() {
      return this._runTask({
        commands: ["count-objects", "--verbose"],
        format: "utf-8",
        parser(stdOut) {
          return parseStringResponse(countObjectsResponse(), [parser2], stdOut);
        }
      });
    }
  };
}
function parseCommitResult(stdOut) {
  const result = {
    author: null,
    branch: "",
    commit: "",
    root: false,
    summary: {
      changes: 0,
      insertions: 0,
      deletions: 0
    }
  };
  return parseStringResponse(result, parsers, stdOut);
}
function commitTask(message, files, customArgs) {
  const commands = [
    "-c",
    "core.abbrev=40",
    "commit",
    ...prefixedArray(message, "-m"),
    ...files,
    ...customArgs
  ];
  return {
    commands,
    format: "utf-8",
    parser: parseCommitResult
  };
}
function commit_default() {
  return {
    commit(message, ...rest) {
      const next = trailingFunctionArgument(arguments);
      const task = rejectDeprecatedSignatures(message) || commitTask(
        asArray(message),
        asArray(filterType(rest[0], filterStringOrStringArray, [])),
        [
          ...asStringArray(filterType(rest[1], filterArray, [])),
          ...getTrailingOptions(arguments, 0, true)
        ]
      );
      return this._runTask(task, next);
    }
  };
  function rejectDeprecatedSignatures(message) {
    return !filterStringOrStringArray(message) && configurationErrorTask(
      `git.commit: requires the commit message to be supplied as a string/string[]`
    );
  }
}
function first_commit_default() {
  return {
    firstCommit() {
      return this._runTask(
        straightThroughStringTask(["rev-list", "--max-parents=0", "HEAD"], true),
        trailingFunctionArgument(arguments)
      );
    }
  };
}
function hashObjectTask(filePath, write) {
  const commands = ["hash-object", filePath];
  if (write) {
    commands.push("-w");
  }
  return straightThroughStringTask(commands, true);
}
function parseInit(bare, path, text2) {
  const response = String(text2).trim();
  let result;
  if (result = initResponseRegex.exec(response)) {
    return new InitSummary(bare, path, false, result[1]);
  }
  if (result = reInitResponseRegex.exec(response)) {
    return new InitSummary(bare, path, true, result[1]);
  }
  let gitDir = "";
  const tokens = response.split(" ");
  while (tokens.length) {
    const token = tokens.shift();
    if (token === "in") {
      gitDir = tokens.join(" ");
      break;
    }
  }
  return new InitSummary(bare, path, /^re/i.test(response), gitDir);
}
function hasBareCommand(command) {
  return command.includes(bareCommand);
}
function initTask(bare = false, path, customArgs) {
  const commands = ["init", ...customArgs];
  if (bare && !hasBareCommand(commands)) {
    commands.splice(1, 0, bareCommand);
  }
  return {
    commands,
    format: "utf-8",
    parser(text2) {
      return parseInit(commands.includes("--bare"), path, text2);
    }
  };
}
function logFormatFromCommand(customArgs) {
  for (let i2 = 0; i2 < customArgs.length; i2++) {
    const format = logFormatRegex.exec(customArgs[i2]);
    if (format) {
      return `--${format[1]}`;
    }
  }
  return "";
}
function isLogFormat(customArg) {
  return logFormatRegex.test(customArg);
}
function getDiffParser(format = "") {
  const parser4 = diffSummaryParsers[format];
  return (stdOut) => parseStringResponse(new DiffSummary(), parser4, stdOut, false);
}
function lineBuilder(tokens, fields) {
  return fields.reduce(
    (line3, field, index) => {
      line3[field] = tokens[index] || "";
      return line3;
    },
    /* @__PURE__ */ Object.create({ diff: null })
  );
}
function createListLogSummaryParser(splitter = SPLITTER, fields = defaultFieldNames, logFormat = "") {
  const parseDiffResult = getDiffParser(logFormat);
  return function(stdOut) {
    const all = toLinesWithContent(
      stdOut.trim(),
      false,
      START_BOUNDARY
    ).map(function(item) {
      const lineDetail = item.split(COMMIT_BOUNDARY);
      const listLogLine = lineBuilder(lineDetail[0].split(splitter), fields);
      if (lineDetail.length > 1 && !!lineDetail[1].trim()) {
        listLogLine.diff = parseDiffResult(lineDetail[1]);
      }
      return listLogLine;
    });
    return {
      all,
      latest: all.length && all[0] || null,
      total: all.length
    };
  };
}
function diffSummaryTask(customArgs) {
  let logFormat = logFormatFromCommand(customArgs);
  const commands = ["diff"];
  if (logFormat === "") {
    logFormat = "--stat";
    commands.push("--stat=4096");
  }
  commands.push(...customArgs);
  return validateLogFormatConfig(commands) || {
    commands,
    format: "utf-8",
    parser: getDiffParser(logFormat)
  };
}
function validateLogFormatConfig(customArgs) {
  const flags = customArgs.filter(isLogFormat);
  if (flags.length > 1) {
    return configurationErrorTask(
      `Summary flags are mutually exclusive - pick one of ${flags.join(",")}`
    );
  }
  if (flags.length && customArgs.includes("-z")) {
    return configurationErrorTask(
      `Summary flag ${flags} parsing is not compatible with null termination option '-z'`
    );
  }
}
function prettyFormat(format, splitter) {
  const fields = [];
  const formatStr = [];
  Object.keys(format).forEach((field) => {
    fields.push(field);
    formatStr.push(String(format[field]));
  });
  return [fields, formatStr.join(splitter)];
}
function userOptions(input) {
  return Object.keys(input).reduce((out, key) => {
    if (!(key in excludeOptions)) {
      out[key] = input[key];
    }
    return out;
  }, {});
}
function parseLogOptions(opt = {}, customArgs = []) {
  const splitter = filterType(opt.splitter, filterString, SPLITTER);
  const format = filterPlainObject(opt.format) ? opt.format : {
    hash: "%H",
    date: opt.strictDate === false ? "%ai" : "%aI",
    message: "%s",
    refs: "%D",
    body: opt.multiLine ? "%B" : "%b",
    author_name: opt.mailMap !== false ? "%aN" : "%an",
    author_email: opt.mailMap !== false ? "%aE" : "%ae"
  };
  const [fields, formatStr] = prettyFormat(format, splitter);
  const suffix = [];
  const command = [
    `--pretty=format:${START_BOUNDARY}${formatStr}${COMMIT_BOUNDARY}`,
    ...customArgs
  ];
  const maxCount = opt.n || opt["max-count"] || opt.maxCount;
  if (maxCount) {
    command.push(`--max-count=${maxCount}`);
  }
  if (opt.from || opt.to) {
    const rangeOperator = opt.symmetric !== false ? "..." : "..";
    suffix.push(`${opt.from || ""}${rangeOperator}${opt.to || ""}`);
  }
  if (filterString(opt.file)) {
    command.push("--follow", c(opt.file));
  }
  appendTaskOptions(userOptions(opt), command);
  return {
    fields,
    splitter,
    commands: [...command, ...suffix]
  };
}
function logTask(splitter, fields, customArgs) {
  const parser4 = createListLogSummaryParser(splitter, fields, logFormatFromCommand(customArgs));
  return {
    commands: ["log", ...customArgs],
    format: "utf-8",
    parser: parser4
  };
}
function log_default() {
  return {
    log(...rest) {
      const next = trailingFunctionArgument(arguments);
      const options = parseLogOptions(
        trailingOptionsArgument(arguments),
        asStringArray(filterType(arguments[0], filterArray, []))
      );
      const task = rejectDeprecatedSignatures(...rest) || validateLogFormatConfig(options.commands) || createLogTask(options);
      return this._runTask(task, next);
    }
  };
  function createLogTask(options) {
    return logTask(options.splitter, options.fields, options.commands);
  }
  function rejectDeprecatedSignatures(from, to) {
    return filterString(from) && filterString(to) && configurationErrorTask(
      `git.log(string, string) should be replaced with git.log({ from: string, to: string })`
    );
  }
}
function objectEnumerationResult(remoteMessages) {
  return remoteMessages.objects = remoteMessages.objects || {
    compressing: 0,
    counting: 0,
    enumerating: 0,
    packReused: 0,
    reused: { count: 0, delta: 0 },
    total: { count: 0, delta: 0 }
  };
}
function asObjectCount(source) {
  const count = /^\s*(\d+)/.exec(source);
  const delta = /delta (\d+)/i.exec(source);
  return {
    count: asNumber(count && count[1] || "0"),
    delta: asNumber(delta && delta[1] || "0")
  };
}
function parseRemoteMessages(_stdOut, stdErr) {
  return parseStringResponse({ remoteMessages: new RemoteMessageSummary() }, parsers2, stdErr);
}
function parsePullErrorResult(stdOut, stdErr) {
  const pullError = parseStringResponse(new PullFailedSummary(), errorParsers, [stdOut, stdErr]);
  return pullError.message && pullError;
}
function mergeTask(customArgs) {
  if (!customArgs.length) {
    return configurationErrorTask("Git.merge requires at least one option");
  }
  return {
    commands: ["merge", ...customArgs],
    format: "utf-8",
    parser(stdOut, stdErr) {
      const merge = parseMergeResult(stdOut, stdErr);
      if (merge.failed) {
        throw new GitResponseError(merge);
      }
      return merge;
    }
  };
}
function pushResultPushedItem(local, remote, status) {
  const deleted = status.includes("deleted");
  const tag = status.includes("tag") || /^refs\/tags/.test(local);
  const alreadyUpdated = !status.includes("new");
  return {
    deleted,
    tag,
    branch: !tag,
    new: !alreadyUpdated,
    alreadyUpdated,
    local,
    remote
  };
}
function pushTagsTask(ref = {}, customArgs) {
  append(customArgs, "--tags");
  return pushTask(ref, customArgs);
}
function pushTask(ref = {}, customArgs) {
  const commands = ["push", ...customArgs];
  if (ref.branch) {
    commands.splice(1, 0, ref.branch);
  }
  if (ref.remote) {
    commands.splice(1, 0, ref.remote);
  }
  remove(commands, "-v");
  append(commands, "--verbose");
  append(commands, "--porcelain");
  return {
    commands,
    format: "utf-8",
    parser: parsePushResult
  };
}
function show_default() {
  return {
    showBuffer() {
      const commands = ["show", ...getTrailingOptions(arguments, 1)];
      if (!commands.includes("--binary")) {
        commands.splice(1, 0, "--binary");
      }
      return this._runTask(
        straightThroughBufferTask(commands),
        trailingFunctionArgument(arguments)
      );
    },
    show() {
      const commands = ["show", ...getTrailingOptions(arguments, 1)];
      return this._runTask(
        straightThroughStringTask(commands),
        trailingFunctionArgument(arguments)
      );
    }
  };
}
function renamedFile(line3) {
  const [to, from] = line3.split(NULL);
  return {
    from: from || to,
    to
  };
}
function parser3(indexX, indexY, handler) {
  return [`${indexX}${indexY}`, handler];
}
function conflicts(indexX, ...indexY) {
  return indexY.map((y2) => parser3(indexX, y2, (result, file) => result.conflicted.push(file)));
}
function splitLine(result, lineStr) {
  const trimmed2 = lineStr.trim();
  switch (" ") {
    case trimmed2.charAt(2):
      return data(trimmed2.charAt(0), trimmed2.charAt(1), trimmed2.slice(3));
    case trimmed2.charAt(1):
      return data(" ", trimmed2.charAt(0), trimmed2.slice(2));
    default:
      return;
  }
  function data(index, workingDir, path) {
    const raw = `${index}${workingDir}`;
    const handler = parsers6.get(raw);
    if (handler) {
      handler(result, path);
    }
    if (raw !== "##" && raw !== "!!") {
      result.files.push(new FileStatusSummary(path, index, workingDir));
    }
  }
}
function statusTask(customArgs) {
  const commands = [
    "status",
    "--porcelain",
    "-b",
    "-u",
    "--null",
    ...customArgs.filter((arg) => !ignoredOptions.includes(arg))
  ];
  return {
    format: "utf-8",
    commands,
    parser(text2) {
      return parseStatusSummary(text2);
    }
  };
}
function versionResponse(major = 0, minor = 0, patch = 0, agent = "", installed = true) {
  return Object.defineProperty(
    {
      major,
      minor,
      patch,
      agent,
      installed
    },
    "toString",
    {
      value() {
        return `${this.major}.${this.minor}.${this.patch}`;
      },
      configurable: false,
      enumerable: false
    }
  );
}
function notInstalledResponse() {
  return versionResponse(0, 0, 0, "", false);
}
function version_default() {
  return {
    version() {
      return this._runTask({
        commands: ["--version"],
        format: "utf-8",
        parser: versionParser,
        onError(result, error, done, fail) {
          if (result.exitCode === -2) {
            return done(Buffer.from(NOT_INSTALLED));
          }
          fail(error);
        }
      });
    }
  };
}
function versionParser(stdOut) {
  if (stdOut === NOT_INSTALLED) {
    return notInstalledResponse();
  }
  return parseStringResponse(versionResponse(0, 0, 0, stdOut), parsers7, stdOut);
}
function createCloneTask(api, task, repoPath, ...args) {
  if (!filterString(repoPath)) {
    return configurationErrorTask(`git.${api}() requires a string 'repoPath'`);
  }
  return task(repoPath, filterType(args[0], filterString), getTrailingOptions(arguments));
}
function clone_default() {
  return {
    clone(repo, ...rest) {
      return this._runTask(
        createCloneTask("clone", cloneTask, filterType(repo, filterString), ...rest),
        trailingFunctionArgument(arguments)
      );
    },
    mirror(repo, ...rest) {
      return this._runTask(
        createCloneTask("mirror", cloneMirrorTask, filterType(repo, filterString), ...rest),
        trailingFunctionArgument(arguments)
      );
    }
  };
}
function applyPatchTask(patches, customArgs) {
  return straightThroughStringTask(["apply", ...customArgs, ...patches]);
}
function branchDeletionSuccess(branch, hash) {
  return {
    branch,
    hash,
    success: true
  };
}
function branchDeletionFailure(branch) {
  return {
    branch,
    hash: null,
    success: false
  };
}
function hasBranchDeletionError(data, processExitCode) {
  return processExitCode === 1 && deleteErrorRegex.test(data);
}
function branchStatus(input) {
  return input ? input.charAt(0) : "";
}
function parseBranchSummary(stdOut, currentOnly = false) {
  return parseStringResponse(
    new BranchSummaryResult(),
    currentOnly ? [currentBranchParser] : parsers9,
    stdOut
  );
}
function containsDeleteBranchCommand(commands) {
  const deleteCommands = ["-d", "-D", "--delete"];
  return commands.some((command) => deleteCommands.includes(command));
}
function branchTask(customArgs) {
  const isDelete = containsDeleteBranchCommand(customArgs);
  const isCurrentOnly = customArgs.includes("--show-current");
  const commands = ["branch", ...customArgs];
  if (commands.length === 1) {
    commands.push("-a");
  }
  if (!commands.includes("-v")) {
    commands.splice(1, 0, "-v");
  }
  return {
    format: "utf-8",
    commands,
    parser(stdOut, stdErr) {
      if (isDelete) {
        return parseBranchDeletions(stdOut, stdErr).all[0];
      }
      return parseBranchSummary(stdOut, isCurrentOnly);
    }
  };
}
function branchLocalTask() {
  return {
    format: "utf-8",
    commands: ["branch", "-v"],
    parser(stdOut) {
      return parseBranchSummary(stdOut);
    }
  };
}
function deleteBranchesTask(branches, forceDelete = false) {
  return {
    format: "utf-8",
    commands: ["branch", "-v", forceDelete ? "-D" : "-d", ...branches],
    parser(stdOut, stdErr) {
      return parseBranchDeletions(stdOut, stdErr);
    },
    onError({ exitCode: exitCode2, stdOut }, error, done, fail) {
      if (!hasBranchDeletionError(String(error), exitCode2)) {
        return fail(error);
      }
      done(stdOut);
    }
  };
}
function deleteBranchTask(branch, forceDelete = false) {
  const task = {
    format: "utf-8",
    commands: ["branch", "-v", forceDelete ? "-D" : "-d", branch],
    parser(stdOut, stdErr) {
      return parseBranchDeletions(stdOut, stdErr).branches[branch];
    },
    onError({ exitCode: exitCode2, stdErr, stdOut }, error, _2, fail) {
      if (!hasBranchDeletionError(String(error), exitCode2)) {
        return fail(error);
      }
      throw new GitResponseError(
        task.parser(bufferToString(stdOut), bufferToString(stdErr)),
        String(error)
      );
    }
  };
  return task;
}
function toPath(input) {
  const path = input.trim().replace(/^["']|["']$/g, "");
  return path && normalize(path);
}
function checkIgnoreTask(paths) {
  return {
    commands: ["check-ignore", ...paths],
    format: "utf-8",
    parser: parseCheckIgnore
  };
}
function parseFetchResult(stdOut, stdErr) {
  const result = {
    raw: stdOut,
    remote: null,
    branches: [],
    tags: [],
    updated: [],
    deleted: []
  };
  return parseStringResponse(result, parsers10, [stdOut, stdErr]);
}
function disallowedCommand(command) {
  return /^--upload-pack(=|$)/.test(command);
}
function fetchTask(remote, branch, customArgs) {
  const commands = ["fetch", ...customArgs];
  if (remote && branch) {
    commands.push(remote, branch);
  }
  const banned = commands.find(disallowedCommand);
  if (banned) {
    return configurationErrorTask(`git.fetch: potential exploit argument blocked.`);
  }
  return {
    commands,
    format: "utf-8",
    parser: parseFetchResult
  };
}
function parseMoveResult(stdOut) {
  return parseStringResponse({ moves: [] }, parsers11, stdOut);
}
function moveTask(from, to) {
  return {
    commands: ["mv", "-v", ...asArray(from), to],
    format: "utf-8",
    parser: parseMoveResult
  };
}
function pullTask(remote, branch, customArgs) {
  const commands = ["pull", ...customArgs];
  if (remote && branch) {
    commands.splice(1, 0, remote, branch);
  }
  return {
    commands,
    format: "utf-8",
    parser(stdOut, stdErr) {
      return parsePullResult(stdOut, stdErr);
    },
    onError(result, _error, _done, fail) {
      const pullError = parsePullErrorResult(
        bufferToString(result.stdOut),
        bufferToString(result.stdErr)
      );
      if (pullError) {
        return fail(new GitResponseError(pullError));
      }
      fail(_error);
    }
  };
}
function parseGetRemotes(text2) {
  const remotes = {};
  forEach(text2, ([name]) => remotes[name] = { name });
  return Object.values(remotes);
}
function parseGetRemotesVerbose(text2) {
  const remotes = {};
  forEach(text2, ([name, url, purpose]) => {
    if (!Object.hasOwn(remotes, name)) {
      remotes[name] = {
        name,
        refs: { fetch: "", push: "" }
      };
    }
    if (purpose && url) {
      remotes[name].refs[purpose.replace(/[^a-z]/g, "")] = url;
    }
  });
  return Object.values(remotes);
}
function forEach(text2, handler) {
  forEachLineWithContent(text2, (line3) => handler(line3.split(/\s+/)));
}
function addRemoteTask(remoteName, remoteRepo, customArgs) {
  return straightThroughStringTask(["remote", "add", ...customArgs, remoteName, remoteRepo]);
}
function getRemotesTask(verbose) {
  const commands = ["remote"];
  if (verbose) {
    commands.push("-v");
  }
  return {
    commands,
    format: "utf-8",
    parser: verbose ? parseGetRemotesVerbose : parseGetRemotes
  };
}
function listRemotesTask(customArgs) {
  const commands = [...customArgs];
  if (commands[0] !== "ls-remote") {
    commands.unshift("ls-remote");
  }
  return straightThroughStringTask(commands);
}
function remoteTask(customArgs) {
  const commands = [...customArgs];
  if (commands[0] !== "remote") {
    commands.unshift("remote");
  }
  return straightThroughStringTask(commands);
}
function removeRemoteTask(remoteName) {
  return straightThroughStringTask(["remote", "remove", remoteName]);
}
function stashListTask(opt = {}, customArgs) {
  const options = parseLogOptions(opt);
  const commands = ["stash", "list", ...options.commands, ...customArgs];
  const parser4 = createListLogSummaryParser(
    options.splitter,
    options.fields,
    logFormatFromCommand(commands)
  );
  return validateLogFormatConfig(commands) || {
    commands,
    format: "utf-8",
    parser: parser4
  };
}
function addSubModuleTask(repo, path) {
  return subModuleTask(["add", repo, path]);
}
function initSubModuleTask(customArgs) {
  return subModuleTask(["init", ...customArgs]);
}
function subModuleTask(customArgs) {
  const commands = [...customArgs];
  if (commands[0] !== "submodule") {
    commands.unshift("submodule");
  }
  return straightThroughStringTask(commands);
}
function updateSubModuleTask(customArgs) {
  return subModuleTask(["update", ...customArgs]);
}
function singleSorted(a, b2) {
  const aIsNum = Number.isNaN(a);
  const bIsNum = Number.isNaN(b2);
  if (aIsNum !== bIsNum) {
    return aIsNum ? 1 : -1;
  }
  return aIsNum ? sorted(a, b2) : 0;
}
function sorted(a, b2) {
  return a === b2 ? 0 : a > b2 ? 1 : -1;
}
function trimmed(input) {
  return input.trim();
}
function toNumber(input) {
  if (typeof input === "string") {
    return parseInt(input.replace(/^\D+/g, ""), 10) || 0;
  }
  return 0;
}
function tagListTask(customArgs = []) {
  const hasCustomSort = customArgs.some((option) => /^--sort=/.test(option));
  return {
    format: "utf-8",
    commands: ["tag", "-l", ...customArgs],
    parser(text2) {
      return parseTagList(text2, hasCustomSort);
    }
  };
}
function addTagTask(name) {
  return {
    format: "utf-8",
    commands: ["tag", name],
    parser() {
      return { name };
    }
  };
}
function addAnnotatedTagTask(name, tagMessage) {
  return {
    format: "utf-8",
    commands: ["tag", "-a", "-m", tagMessage, name],
    parser() {
      return { name };
    }
  };
}
function abortPlugin(signal) {
  if (!signal) {
    return;
  }
  const onSpawnAfter = {
    type: "spawn.after",
    action(_data, context) {
      function kill() {
        context.kill(new GitPluginError(void 0, "abort", "Abort signal received"));
      }
      signal.addEventListener("abort", kill);
      context.spawned.on("close", () => signal.removeEventListener("abort", kill));
    }
  };
  const onSpawnBefore = {
    type: "spawn.before",
    action(_data, context) {
      if (signal.aborted) {
        context.kill(new GitPluginError(void 0, "abort", "Abort already signaled"));
      }
    }
  };
  return [onSpawnBefore, onSpawnAfter];
}
function blockUnsafeOperationsPlugin(options = {}) {
  return {
    type: "spawn.args",
    action(args, { env: env2 }) {
      for (const vulnerability of ne(args, env2)) {
        if (options[vulnerability.category] !== true) {
          throw new GitPluginError(void 0, "unsafe", vulnerability.message);
        }
      }
      return args;
    }
  };
}
function commandConfigPrefixingPlugin(configuration) {
  const prefix = prefixedArray(configuration, "-c");
  return {
    type: "spawn.args",
    action(data) {
      return [...prefix, ...data];
    }
  };
}
function completionDetectionPlugin({
  onClose = true,
  onExit = 50
} = {}) {
  function createEvents() {
    let exitCode2 = -1;
    const events = {
      close: (0, import_promise_deferred2.deferred)(),
      closeTimeout: (0, import_promise_deferred2.deferred)(),
      exit: (0, import_promise_deferred2.deferred)(),
      exitTimeout: (0, import_promise_deferred2.deferred)()
    };
    const result = Promise.race([
      onClose === false ? never : events.closeTimeout.promise,
      onExit === false ? never : events.exitTimeout.promise
    ]);
    configureTimeout(onClose, events.close, events.closeTimeout);
    configureTimeout(onExit, events.exit, events.exitTimeout);
    return {
      close(code) {
        exitCode2 = code;
        events.close.done();
      },
      exit(code) {
        exitCode2 = code;
        events.exit.done();
      },
      get exitCode() {
        return exitCode2;
      },
      result
    };
  }
  function configureTimeout(flag, event, timeout) {
    if (flag === false) {
      return;
    }
    (flag === true ? event.promise : event.promise.then(() => delay(flag))).then(timeout.done);
  }
  return {
    type: "spawn.after",
    async action(_data, { spawned, close }) {
      const events = createEvents();
      let deferClose = true;
      let quickClose = () => void (deferClose = false);
      spawned.stdout?.on("data", quickClose);
      spawned.stderr?.on("data", quickClose);
      spawned.on("error", quickClose);
      spawned.on("close", (code) => events.close(code));
      spawned.on("exit", (code) => events.exit(code));
      try {
        await events.result;
        if (deferClose) {
          await delay(50);
        }
        close(events.exitCode);
      } catch (err) {
        close(events.exitCode, err);
      }
    }
  };
}
function isBadArgument(arg) {
  return !arg || !/^([a-z]:)?([a-z0-9/.\\_~-]+)$/i.test(arg);
}
function toBinaryConfig(input, allowUnsafe) {
  if (input.length < 1 || input.length > 2) {
    throw new GitPluginError(void 0, "binary", WRONG_NUMBER_ERR);
  }
  const isBad = input.some(isBadArgument);
  if (isBad) {
    if (allowUnsafe) {
      console.warn(WRONG_CHARS_ERR);
    } else {
      throw new GitPluginError(void 0, "binary", WRONG_CHARS_ERR);
    }
  }
  const [binary, prefix] = input;
  return {
    binary,
    prefix
  };
}
function customBinaryPlugin(plugins, input = ["git"], allowUnsafe = false) {
  let config = toBinaryConfig(asArray(input), allowUnsafe);
  plugins.on("binary", (input2) => {
    config = toBinaryConfig(asArray(input2), allowUnsafe);
  });
  plugins.append("spawn.binary", () => {
    return config.binary;
  });
  plugins.append("spawn.args", (data) => {
    return config.prefix ? [config.prefix, ...data] : data;
  });
}
function isTaskError(result) {
  return !!(result.exitCode && result.stdErr.length);
}
function getErrorMessage(result) {
  return Buffer.concat([...result.stdOut, ...result.stdErr]);
}
function errorDetectionHandler(overwrite = false, isError = isTaskError, errorMessage = getErrorMessage) {
  return (error, result) => {
    if (!overwrite && error || !isError(result)) {
      return error;
    }
    return errorMessage(result);
  };
}
function errorDetectionPlugin(config) {
  return {
    type: "task.error",
    action(data, context) {
      const error = config(data.error, {
        stdErr: context.stdErr,
        stdOut: context.stdOut,
        exitCode: context.exitCode
      });
      if (Buffer.isBuffer(error)) {
        return { error: new GitError(void 0, error.toString("utf-8")) };
      }
      return {
        error
      };
    }
  };
}
function progressMonitorPlugin(progress) {
  const progressCommand = "--progress";
  const progressMethods = ["checkout", "clone", "fetch", "pull", "push"];
  const onProgress = {
    type: "spawn.after",
    action(_data, context) {
      if (!context.commands.includes(progressCommand)) {
        return;
      }
      context.spawned.stderr?.on("data", (chunk) => {
        const message = /^([\s\S]+?):\s*(\d+)% \((\d+)\/(\d+)\)/.exec(chunk.toString("utf8"));
        if (!message) {
          return;
        }
        progress({
          method: context.method,
          stage: progressEventStage(message[1]),
          progress: asNumber(message[2]),
          processed: asNumber(message[3]),
          total: asNumber(message[4])
        });
      });
    }
  };
  const onArgs = {
    type: "spawn.args",
    action(args, context) {
      if (!progressMethods.includes(context.method)) {
        return args;
      }
      return including(args, progressCommand);
    }
  };
  return [onArgs, onProgress];
}
function progressEventStage(input) {
  return String(input.toLowerCase().split(" ", 1)) || "unknown";
}
function spawnOptionsPlugin(spawnOptions) {
  const options = pick(spawnOptions, ["uid", "gid"]);
  return {
    type: "spawn.options",
    action(data) {
      return { ...options, ...data };
    }
  };
}
function timeoutPlugin({
  block,
  stdErr = true,
  stdOut = true
}) {
  if (block > 0) {
    return {
      type: "spawn.after",
      action(_data, context) {
        let timeout;
        function wait() {
          timeout && clearTimeout(timeout);
          timeout = setTimeout(kill, block);
        }
        function stop() {
          context.spawned.stdout?.off("data", wait);
          context.spawned.stderr?.off("data", wait);
          context.spawned.off("exit", stop);
          context.spawned.off("close", stop);
          timeout && clearTimeout(timeout);
        }
        function kill() {
          stop();
          context.kill(new GitPluginError(void 0, "timeout", `block timeout reached`));
        }
        stdOut && context.spawned.stdout?.on("data", wait);
        stdErr && context.spawned.stderr?.on("data", wait);
        context.spawned.on("exit", stop);
        context.spawned.on("close", stop);
        wait();
      }
    };
  }
}
function suffixPathsPlugin() {
  return {
    type: "spawn.args",
    action(data) {
      const prefix = [];
      let suffix;
      function append2(args) {
        (suffix = suffix || []).push(...args);
      }
      for (let i2 = 0; i2 < data.length; i2++) {
        const param = data[i2];
        if (r(param)) {
          append2(o(param));
          continue;
        }
        if (param === "--") {
          append2(
            data.slice(i2 + 1).flatMap((item) => r(item) && o(item) || item)
          );
          break;
        }
        prefix.push(param);
      }
      return !suffix ? prefix : [...prefix, "--", ...suffix.map(String)];
    }
  };
}
function gitInstanceFactory(baseDir, options) {
  const plugins = new PluginStore();
  const config = createInstanceConfig(
    baseDir && (typeof baseDir === "string" ? { baseDir } : baseDir) || {},
    options
  );
  if (!folderExists(config.baseDir)) {
    throw new GitConstructError(
      config,
      `Cannot use simple-git on a directory that does not exist`
    );
  }
  if (Array.isArray(config.config)) {
    plugins.add(commandConfigPrefixingPlugin(config.config));
  }
  plugins.add(blockUnsafeOperationsPlugin(config.unsafe));
  plugins.add(completionDetectionPlugin(config.completion));
  config.abort && plugins.add(abortPlugin(config.abort));
  config.progress && plugins.add(progressMonitorPlugin(config.progress));
  config.timeout && plugins.add(timeoutPlugin(config.timeout));
  config.spawnOptions && plugins.add(spawnOptionsPlugin(config.spawnOptions));
  plugins.add(suffixPathsPlugin());
  plugins.add(errorDetectionPlugin(errorDetectionHandler(true)));
  config.errors && plugins.add(errorDetectionPlugin(config.errors));
  customBinaryPlugin(plugins, config.binary, config.unsafe?.allowUnsafeCustomBinary);
  return new Git(config, plugins);
}
var import_file_exists, import_debug, import_promise_deferred, import_promise_deferred2, __defProp2, __getOwnPropDesc2, __getOwnPropNames2, __hasOwnProp2, __esm2, __commonJS2, __export2, __copyProps2, __toCommonJS, GitError, init_git_error, GitResponseError, init_git_response_error, TaskConfigurationError, init_task_configuration_error, NULL, NOOP, objectToString, init_util2, filterArray, filterNumber, filterString, filterStringOrStringArray, filterHasLength, init_argument_filters, ExitCodes, init_exit_codes, GitOutputStreams, init_git_output_streams, LineParser, RemoteLineParser, init_line_parser, defaultOptions, init_simple_git_options, init_task_options, init_task_parser, utils_exports, init_utils, check_is_repo_exports, CheckRepoActions, onError, parser, init_check_is_repo, CleanResponse, removalRegexp, dryRunRemovalRegexp, isFolderRegexp, init_CleanSummary, task_exports, EMPTY_COMMANDS, init_task, clean_exports, CONFIG_ERROR_INTERACTIVE_MODE, CONFIG_ERROR_MODE_REQUIRED, CONFIG_ERROR_UNKNOWN_OPTION, CleanOptions, CleanOptionValues, init_clean, ConfigList, init_ConfigList, GitConfigScope, init_config2, DiffNameStatus, diffNameStatus, init_diff_name_status, disallowedOptions, Query, _a, GrepQuery, init_grep, reset_exports, ResetMode, validResetModes, init_reset, init_git_logger, TasksPendingQueue, init_tasks_pending_queue, GitExecutorChain, init_git_executor_chain, git_executor_exports, GitExecutor, init_git_executor, init_task_callback, init_change_working_directory, init_checkout, parser2, init_count_objects, parsers, init_parse_commit, init_commit, init_first_commit, init_hash_object, InitSummary, initResponseRegex, reInitResponseRegex, init_InitSummary, bareCommand, init_init, logFormatRegex, init_log_format, DiffSummary, init_DiffSummary, statParser, numStatParser, nameOnlyParser, nameStatusParser, diffSummaryParsers, init_parse_diff_summary, START_BOUNDARY, COMMIT_BOUNDARY, SPLITTER, defaultFieldNames, init_parse_list_log_summary, diff_exports, init_diff, excludeOptions, init_log, MergeSummaryConflict, MergeSummaryDetail, init_MergeSummary, PullSummary, PullFailedSummary, init_PullSummary, remoteMessagesObjectParsers, init_parse_remote_objects, parsers2, RemoteMessageSummary, init_parse_remote_messages, FILE_UPDATE_REGEX, SUMMARY_REGEX, ACTION_REGEX, parsers3, errorParsers, parsePullDetail, parsePullResult, init_parse_pull, parsers4, parseMergeResult, parseMergeDetail, init_parse_merge, init_merge, parsers5, parsePushResult, parsePushDetail, init_parse_push, push_exports, init_push, init_show, fromPathRegex, FileStatusSummary, init_FileStatusSummary, StatusSummary, parsers6, parseStatusSummary, init_StatusSummary, ignoredOptions, init_status2, NOT_INSTALLED, parsers7, init_version, cloneTask, cloneMirrorTask, init_clone, simple_git_api_exports, SimpleGitApi, init_simple_git_api, scheduler_exports, createScheduledTask, Scheduler, init_scheduler, apply_patch_exports, init_apply_patch, BranchDeletionBatch, init_BranchDeleteSummary, deleteSuccessRegex, deleteErrorRegex, parsers8, parseBranchDeletions, init_parse_branch_delete, BranchSummaryResult, init_BranchSummary, parsers9, currentBranchParser, init_parse_branch, branch_exports, init_branch, parseCheckIgnore, init_CheckIgnore, check_ignore_exports, init_check_ignore, parsers10, init_parse_fetch, fetch_exports, init_fetch, parsers11, init_parse_move, move_exports, init_move, pull_exports, init_pull, init_GetRemoteSummary, remote_exports, init_remote, stash_list_exports, init_stash_list, sub_module_exports, init_sub_module, TagList, parseTagList, init_TagList, tag_exports, init_tag, require_git, GitConstructError, GitPluginError, never, WRONG_NUMBER_ERR, WRONG_CHARS_ERR, PluginStore, Git, simpleGit;
var init_esm = __esm({
  "node_modules/simple-git/dist/esm/index.js"() {
    import_file_exists = __toESM(require_dist(), 1);
    init_dist();
    init_dist();
    import_debug = __toESM(require_src(), 1);
    init_dist();
    init_dist();
    import_promise_deferred = __toESM(require_dist2(), 1);
    init_dist();
    init_dist2();
    import_promise_deferred2 = __toESM(require_dist2(), 1);
    init_dist();
    __defProp2 = Object.defineProperty;
    __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    __getOwnPropNames2 = Object.getOwnPropertyNames;
    __hasOwnProp2 = Object.prototype.hasOwnProperty;
    __esm2 = (fn, res) => function __init() {
      return fn && (res = (0, fn[__getOwnPropNames2(fn)[0]])(fn = 0)), res;
    };
    __commonJS2 = (cb, mod) => function __require2() {
      return mod || (0, cb[__getOwnPropNames2(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    };
    __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    __toCommonJS = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    init_git_error = __esm2({
      "src/lib/errors/git-error.ts"() {
        "use strict";
        GitError = class extends Error {
          constructor(task, message) {
            super(message);
            this.task = task;
            Object.setPrototypeOf(this, new.target.prototype);
          }
        };
      }
    });
    init_git_response_error = __esm2({
      "src/lib/errors/git-response-error.ts"() {
        "use strict";
        init_git_error();
        GitResponseError = class extends GitError {
          constructor(git, message) {
            super(void 0, message || String(git));
            this.git = git;
          }
        };
      }
    });
    init_task_configuration_error = __esm2({
      "src/lib/errors/task-configuration-error.ts"() {
        "use strict";
        init_git_error();
        TaskConfigurationError = class extends GitError {
          constructor(message) {
            super(void 0, message);
          }
        };
      }
    });
    init_util2 = __esm2({
      "src/lib/utils/util.ts"() {
        "use strict";
        init_argument_filters();
        NULL = "\0";
        NOOP = () => {
        };
        objectToString = Object.prototype.toString.call.bind(Object.prototype.toString);
      }
    });
    init_argument_filters = __esm2({
      "src/lib/utils/argument-filters.ts"() {
        "use strict";
        init_util2();
        filterArray = (input) => {
          return Array.isArray(input);
        };
        filterNumber = (input) => {
          return typeof input === "number";
        };
        filterString = (input) => {
          return typeof input === "string" || r(input);
        };
        filterStringOrStringArray = (input) => {
          return filterString(input) || Array.isArray(input) && input.every(filterString);
        };
        filterHasLength = (input) => {
          if (input == null || "number|boolean|function".includes(typeof input)) {
            return false;
          }
          return typeof input.length === "number";
        };
      }
    });
    init_exit_codes = __esm2({
      "src/lib/utils/exit-codes.ts"() {
        "use strict";
        ExitCodes = /* @__PURE__ */ ((ExitCodes2) => {
          ExitCodes2[ExitCodes2["SUCCESS"] = 0] = "SUCCESS";
          ExitCodes2[ExitCodes2["ERROR"] = 1] = "ERROR";
          ExitCodes2[ExitCodes2["NOT_FOUND"] = -2] = "NOT_FOUND";
          ExitCodes2[ExitCodes2["UNCLEAN"] = 128] = "UNCLEAN";
          return ExitCodes2;
        })(ExitCodes || {});
      }
    });
    init_git_output_streams = __esm2({
      "src/lib/utils/git-output-streams.ts"() {
        "use strict";
        GitOutputStreams = class _GitOutputStreams {
          constructor(stdOut, stdErr) {
            this.stdOut = stdOut;
            this.stdErr = stdErr;
          }
          asStrings() {
            return new _GitOutputStreams(this.stdOut.toString("utf8"), this.stdErr.toString("utf8"));
          }
        };
      }
    });
    init_line_parser = __esm2({
      "src/lib/utils/line-parser.ts"() {
        "use strict";
        LineParser = class {
          constructor(regExp, useMatches) {
            this.matches = [];
            this.useMatches = useMatchesDefault;
            this.parse = (line3, target) => {
              this.resetMatches();
              if (!this._regExp.every((reg, index) => this.addMatch(reg, index, line3(index)))) {
                return false;
              }
              return this.useMatches(target, this.prepareMatches()) !== false;
            };
            this._regExp = Array.isArray(regExp) ? regExp : [regExp];
            if (useMatches) {
              this.useMatches = useMatches;
            }
          }
          resetMatches() {
            this.matches.length = 0;
          }
          prepareMatches() {
            return this.matches;
          }
          addMatch(reg, index, line3) {
            const matched = line3 && reg.exec(line3);
            if (matched) {
              this.pushMatch(index, matched);
            }
            return !!matched;
          }
          pushMatch(_index, matched) {
            this.matches.push(...matched.slice(1));
          }
        };
        RemoteLineParser = class extends LineParser {
          addMatch(reg, index, line3) {
            return /^remote:\s/.test(String(line3)) && super.addMatch(reg, index, line3);
          }
          pushMatch(index, matched) {
            if (index > 0 || matched.length > 1) {
              super.pushMatch(index, matched);
            }
          }
        };
      }
    });
    init_simple_git_options = __esm2({
      "src/lib/utils/simple-git-options.ts"() {
        "use strict";
        defaultOptions = {
          binary: "git",
          maxConcurrentProcesses: 5,
          config: [],
          trimmed: false
        };
      }
    });
    init_task_options = __esm2({
      "src/lib/utils/task-options.ts"() {
        "use strict";
        init_argument_filters();
        init_util2();
      }
    });
    init_task_parser = __esm2({
      "src/lib/utils/task-parser.ts"() {
        "use strict";
        init_util2();
      }
    });
    utils_exports = {};
    __export2(utils_exports, {
      ExitCodes: () => ExitCodes,
      GitOutputStreams: () => GitOutputStreams,
      LineParser: () => LineParser,
      NOOP: () => NOOP,
      NULL: () => NULL,
      RemoteLineParser: () => RemoteLineParser,
      append: () => append,
      appendTaskOptions: () => appendTaskOptions,
      asArray: () => asArray,
      asCamelCase: () => asCamelCase,
      asFunction: () => asFunction,
      asNumber: () => asNumber,
      asStringArray: () => asStringArray,
      bufferToString: () => bufferToString,
      callTaskParser: () => callTaskParser,
      createInstanceConfig: () => createInstanceConfig,
      delay: () => delay,
      filterArray: () => filterArray,
      filterFunction: () => filterFunction,
      filterHasLength: () => filterHasLength,
      filterNumber: () => filterNumber,
      filterPlainObject: () => filterPlainObject,
      filterPrimitives: () => filterPrimitives,
      filterString: () => filterString,
      filterStringOrStringArray: () => filterStringOrStringArray,
      filterType: () => filterType,
      first: () => first,
      folderExists: () => folderExists,
      forEachLineWithContent: () => forEachLineWithContent,
      getTrailingOptions: () => getTrailingOptions,
      including: () => including,
      isUserFunction: () => isUserFunction,
      last: () => last,
      objectToString: () => objectToString,
      orVoid: () => orVoid,
      parseStringResponse: () => parseStringResponse,
      pick: () => pick,
      prefixedArray: () => prefixedArray,
      remove: () => remove,
      splitOn: () => splitOn,
      toLinesWithContent: () => toLinesWithContent,
      trailingFunctionArgument: () => trailingFunctionArgument,
      trailingOptionsArgument: () => trailingOptionsArgument
    });
    init_utils = __esm2({
      "src/lib/utils/index.ts"() {
        "use strict";
        init_argument_filters();
        init_exit_codes();
        init_git_output_streams();
        init_line_parser();
        init_simple_git_options();
        init_task_options();
        init_task_parser();
        init_util2();
      }
    });
    check_is_repo_exports = {};
    __export2(check_is_repo_exports, {
      CheckRepoActions: () => CheckRepoActions,
      checkIsBareRepoTask: () => checkIsBareRepoTask,
      checkIsRepoRootTask: () => checkIsRepoRootTask,
      checkIsRepoTask: () => checkIsRepoTask
    });
    init_check_is_repo = __esm2({
      "src/lib/tasks/check-is-repo.ts"() {
        "use strict";
        init_utils();
        CheckRepoActions = /* @__PURE__ */ ((CheckRepoActions2) => {
          CheckRepoActions2["BARE"] = "bare";
          CheckRepoActions2["IN_TREE"] = "tree";
          CheckRepoActions2["IS_REPO_ROOT"] = "root";
          return CheckRepoActions2;
        })(CheckRepoActions || {});
        onError = ({ exitCode: exitCode2 }, error, done, fail) => {
          if (exitCode2 === 128 && isNotRepoMessage(error)) {
            return done(Buffer.from("false"));
          }
          fail(error);
        };
        parser = (text2) => {
          return text2.trim() === "true";
        };
      }
    });
    init_CleanSummary = __esm2({
      "src/lib/responses/CleanSummary.ts"() {
        "use strict";
        init_utils();
        CleanResponse = class {
          constructor(dryRun) {
            this.dryRun = dryRun;
            this.paths = [];
            this.files = [];
            this.folders = [];
          }
        };
        removalRegexp = /^[a-z]+\s*/i;
        dryRunRemovalRegexp = /^[a-z]+\s+[a-z]+\s*/i;
        isFolderRegexp = /\/$/;
      }
    });
    task_exports = {};
    __export2(task_exports, {
      EMPTY_COMMANDS: () => EMPTY_COMMANDS,
      adhocExecTask: () => adhocExecTask,
      configurationErrorTask: () => configurationErrorTask,
      isBufferTask: () => isBufferTask,
      isEmptyTask: () => isEmptyTask,
      straightThroughBufferTask: () => straightThroughBufferTask,
      straightThroughStringTask: () => straightThroughStringTask
    });
    init_task = __esm2({
      "src/lib/tasks/task.ts"() {
        "use strict";
        init_task_configuration_error();
        EMPTY_COMMANDS = [];
      }
    });
    clean_exports = {};
    __export2(clean_exports, {
      CONFIG_ERROR_INTERACTIVE_MODE: () => CONFIG_ERROR_INTERACTIVE_MODE,
      CONFIG_ERROR_MODE_REQUIRED: () => CONFIG_ERROR_MODE_REQUIRED,
      CONFIG_ERROR_UNKNOWN_OPTION: () => CONFIG_ERROR_UNKNOWN_OPTION,
      CleanOptions: () => CleanOptions,
      cleanTask: () => cleanTask,
      cleanWithOptionsTask: () => cleanWithOptionsTask,
      isCleanOptionsArray: () => isCleanOptionsArray
    });
    init_clean = __esm2({
      "src/lib/tasks/clean.ts"() {
        "use strict";
        init_CleanSummary();
        init_utils();
        init_task();
        CONFIG_ERROR_INTERACTIVE_MODE = "Git clean interactive mode is not supported";
        CONFIG_ERROR_MODE_REQUIRED = 'Git clean mode parameter ("n" or "f") is required';
        CONFIG_ERROR_UNKNOWN_OPTION = "Git clean unknown option found in: ";
        CleanOptions = /* @__PURE__ */ ((CleanOptions2) => {
          CleanOptions2["DRY_RUN"] = "n";
          CleanOptions2["FORCE"] = "f";
          CleanOptions2["IGNORED_INCLUDED"] = "x";
          CleanOptions2["IGNORED_ONLY"] = "X";
          CleanOptions2["EXCLUDING"] = "e";
          CleanOptions2["QUIET"] = "q";
          CleanOptions2["RECURSIVE"] = "d";
          return CleanOptions2;
        })(CleanOptions || {});
        CleanOptionValues = /* @__PURE__ */ new Set([
          "i",
          ...asStringArray(Object.values(CleanOptions))
        ]);
      }
    });
    init_ConfigList = __esm2({
      "src/lib/responses/ConfigList.ts"() {
        "use strict";
        init_utils();
        ConfigList = class {
          constructor() {
            this.files = [];
            this.values = /* @__PURE__ */ Object.create(null);
          }
          get all() {
            if (!this._all) {
              this._all = this.files.reduce((all, file) => {
                return Object.assign(all, this.values[file]);
              }, {});
            }
            return this._all;
          }
          addFile(file) {
            if (!(file in this.values)) {
              const latest = last(this.files);
              this.values[file] = latest ? Object.create(this.values[latest]) : {};
              this.files.push(file);
            }
            return this.values[file];
          }
          addValue(file, key, value) {
            const values = this.addFile(file);
            if (!Object.hasOwn(values, key)) {
              values[key] = value;
            } else if (Array.isArray(values[key])) {
              values[key].push(value);
            } else {
              values[key] = [values[key], value];
            }
            this._all = void 0;
          }
        };
      }
    });
    init_config2 = __esm2({
      "src/lib/tasks/config.ts"() {
        "use strict";
        init_ConfigList();
        init_utils();
        GitConfigScope = /* @__PURE__ */ ((GitConfigScope2) => {
          GitConfigScope2["system"] = "system";
          GitConfigScope2["global"] = "global";
          GitConfigScope2["local"] = "local";
          GitConfigScope2["worktree"] = "worktree";
          return GitConfigScope2;
        })(GitConfigScope || {});
      }
    });
    init_diff_name_status = __esm2({
      "src/lib/tasks/diff-name-status.ts"() {
        "use strict";
        DiffNameStatus = /* @__PURE__ */ ((DiffNameStatus2) => {
          DiffNameStatus2["ADDED"] = "A";
          DiffNameStatus2["COPIED"] = "C";
          DiffNameStatus2["DELETED"] = "D";
          DiffNameStatus2["MODIFIED"] = "M";
          DiffNameStatus2["RENAMED"] = "R";
          DiffNameStatus2["CHANGED"] = "T";
          DiffNameStatus2["UNMERGED"] = "U";
          DiffNameStatus2["UNKNOWN"] = "X";
          DiffNameStatus2["BROKEN"] = "B";
          return DiffNameStatus2;
        })(DiffNameStatus || {});
        diffNameStatus = new Set(Object.values(DiffNameStatus));
      }
    });
    init_grep = __esm2({
      "src/lib/tasks/grep.ts"() {
        "use strict";
        init_utils();
        init_task();
        disallowedOptions = ["-h"];
        Query = Symbol("grepQuery");
        GrepQuery = class {
          constructor() {
            this[_a] = [];
          }
          *[(_a = Query, Symbol.iterator)]() {
            for (const query of this[Query]) {
              yield query;
            }
          }
          and(...and) {
            and.length && this[Query].push("--and", "(", ...prefixedArray(and, "-e"), ")");
            return this;
          }
          param(...param) {
            this[Query].push(...prefixedArray(param, "-e"));
            return this;
          }
        };
      }
    });
    reset_exports = {};
    __export2(reset_exports, {
      ResetMode: () => ResetMode,
      getResetMode: () => getResetMode,
      resetTask: () => resetTask
    });
    init_reset = __esm2({
      "src/lib/tasks/reset.ts"() {
        "use strict";
        init_utils();
        init_task();
        ResetMode = /* @__PURE__ */ ((ResetMode2) => {
          ResetMode2["MIXED"] = "mixed";
          ResetMode2["SOFT"] = "soft";
          ResetMode2["HARD"] = "hard";
          ResetMode2["MERGE"] = "merge";
          ResetMode2["KEEP"] = "keep";
          return ResetMode2;
        })(ResetMode || {});
        validResetModes = asStringArray(Object.values(ResetMode));
      }
    });
    init_git_logger = __esm2({
      "src/lib/git-logger.ts"() {
        "use strict";
        init_utils();
        import_debug.default.formatters.L = (value) => String(filterHasLength(value) ? value.length : "-");
        import_debug.default.formatters.B = (value) => {
          if (Buffer.isBuffer(value)) {
            return value.toString("utf8");
          }
          return objectToString(value);
        };
      }
    });
    init_tasks_pending_queue = __esm2({
      "src/lib/runners/tasks-pending-queue.ts"() {
        "use strict";
        init_git_error();
        init_git_logger();
        TasksPendingQueue = class _TasksPendingQueue {
          constructor(logLabel = "GitExecutor") {
            this.logLabel = logLabel;
            this._queue = /* @__PURE__ */ new Map();
          }
          withProgress(task) {
            return this._queue.get(task);
          }
          createProgress(task) {
            const name = _TasksPendingQueue.getName(task.commands[0]);
            const logger = createLogger(this.logLabel, name);
            return {
              task,
              logger,
              name
            };
          }
          push(task) {
            const progress = this.createProgress(task);
            progress.logger("Adding task to the queue, commands = %o", task.commands);
            this._queue.set(task, progress);
            return progress;
          }
          fatal(err) {
            for (const [task, { logger }] of Array.from(this._queue.entries())) {
              if (task === err.task) {
                logger.info(`Failed %o`, err);
                logger(
                  `Fatal exception, any as-yet un-started tasks run through this executor will not be attempted`
                );
              } else {
                logger.info(
                  `A fatal exception occurred in a previous task, the queue has been purged: %o`,
                  err.message
                );
              }
              this.complete(task);
            }
            if (this._queue.size !== 0) {
              throw new Error(`Queue size should be zero after fatal: ${this._queue.size}`);
            }
          }
          complete(task) {
            const progress = this.withProgress(task);
            if (progress) {
              this._queue.delete(task);
            }
          }
          attempt(task) {
            const progress = this.withProgress(task);
            if (!progress) {
              throw new GitError(void 0, "TasksPendingQueue: attempt called for an unknown task");
            }
            progress.logger("Starting task");
            return progress;
          }
          static getName(name = "empty") {
            return `task:${name}:${++_TasksPendingQueue.counter}`;
          }
          static {
            this.counter = 0;
          }
        };
      }
    });
    init_git_executor_chain = __esm2({
      "src/lib/runners/git-executor-chain.ts"() {
        "use strict";
        init_git_error();
        init_task();
        init_utils();
        init_tasks_pending_queue();
        GitExecutorChain = class {
          constructor(_executor, _scheduler, _plugins) {
            this._executor = _executor;
            this._scheduler = _scheduler;
            this._plugins = _plugins;
            this._chain = Promise.resolve();
            this._queue = new TasksPendingQueue();
          }
          get cwd() {
            return this._cwd || this._executor.cwd;
          }
          set cwd(cwd) {
            this._cwd = cwd;
          }
          get env() {
            return this._executor.env;
          }
          get outputHandler() {
            return this._executor.outputHandler;
          }
          chain() {
            return this;
          }
          push(task) {
            this._queue.push(task);
            return this._chain = this._chain.then(() => this.attemptTask(task));
          }
          async attemptTask(task) {
            const onScheduleComplete = await this._scheduler.next();
            const onQueueComplete = () => this._queue.complete(task);
            try {
              const { logger } = this._queue.attempt(task);
              return await (isEmptyTask(task) ? this.attemptEmptyTask(task, logger) : this.attemptRemoteTask(task, logger));
            } catch (e) {
              throw this.onFatalException(task, e);
            } finally {
              onQueueComplete();
              onScheduleComplete();
            }
          }
          onFatalException(task, e) {
            const gitError = e instanceof GitError ? Object.assign(e, { task }) : new GitError(task, e && String(e));
            this._chain = Promise.resolve();
            this._queue.fatal(gitError);
            return gitError;
          }
          async attemptRemoteTask(task, logger) {
            const binary = this._plugins.exec("spawn.binary", "", pluginContext(task, task.commands));
            const args = this._plugins.exec("spawn.args", [...task.commands], {
              ...pluginContext(task, task.commands),
              env: { ...this.env }
            });
            const raw = await this.gitResponse(
              task,
              binary,
              args,
              this.outputHandler,
              logger.step("SPAWN")
            );
            const outputStreams = await this.handleTaskData(task, args, raw, logger.step("HANDLE"));
            logger(`passing response to task's parser as a %s`, task.format);
            if (isBufferTask(task)) {
              return callTaskParser(task.parser, outputStreams);
            }
            return callTaskParser(task.parser, outputStreams.asStrings());
          }
          async attemptEmptyTask(task, logger) {
            logger(`empty task bypassing child process to call to task's parser`);
            return task.parser(this);
          }
          handleTaskData(task, args, result, logger) {
            const { exitCode: exitCode2, rejection, stdOut, stdErr } = result;
            return new Promise((done, fail) => {
              logger(`Preparing to handle process response exitCode=%d stdOut=`, exitCode2);
              const { error } = this._plugins.exec(
                "task.error",
                { error: rejection },
                {
                  ...pluginContext(task, args),
                  ...result
                }
              );
              if (error && task.onError) {
                logger.info(`exitCode=%s handling with custom error handler`);
                return task.onError(
                  result,
                  error,
                  (newStdOut) => {
                    logger.info(`custom error handler treated as success`);
                    logger(`custom error returned a %s`, objectToString(newStdOut));
                    done(
                      new GitOutputStreams(
                        Array.isArray(newStdOut) ? Buffer.concat(newStdOut) : newStdOut,
                        Buffer.concat(stdErr)
                      )
                    );
                  },
                  fail
                );
              }
              if (error) {
                logger.info(
                  `handling as error: exitCode=%s stdErr=%s rejection=%o`,
                  exitCode2,
                  stdErr.length,
                  rejection
                );
                return fail(error);
              }
              logger.info(`retrieving task output complete`);
              done(new GitOutputStreams(Buffer.concat(stdOut), Buffer.concat(stdErr)));
            });
          }
          async gitResponse(task, command, args, outputHandler, logger) {
            const outputLogger = logger.sibling("output");
            const spawnOptions = this._plugins.exec(
              "spawn.options",
              {
                cwd: this.cwd,
                env: this.env,
                windowsHide: true
              },
              pluginContext(task, task.commands)
            );
            return new Promise((done) => {
              const stdOut = [];
              const stdErr = [];
              logger.info(`%s %o`, command, args);
              logger("%O", spawnOptions);
              let rejection = this._beforeSpawn(task, args);
              if (rejection) {
                return done({
                  stdOut,
                  stdErr,
                  exitCode: 9901,
                  rejection
                });
              }
              this._plugins.exec("spawn.before", void 0, {
                ...pluginContext(task, args),
                kill(reason) {
                  rejection = reason || rejection;
                }
              });
              const spawned = spawn(command, args, spawnOptions);
              spawned.stdout.on(
                "data",
                onDataReceived(stdOut, "stdOut", logger, outputLogger.step("stdOut"))
              );
              spawned.stderr.on(
                "data",
                onDataReceived(stdErr, "stdErr", logger, outputLogger.step("stdErr"))
              );
              spawned.on("error", onErrorReceived(stdErr, logger));
              if (outputHandler) {
                logger(`Passing child process stdOut/stdErr to custom outputHandler`);
                outputHandler(command, spawned.stdout, spawned.stderr, [...args]);
              }
              this._plugins.exec("spawn.after", void 0, {
                ...pluginContext(task, args),
                spawned,
                close(exitCode2, reason) {
                  done({
                    stdOut,
                    stdErr,
                    exitCode: exitCode2,
                    rejection: rejection || reason
                  });
                },
                kill(reason) {
                  if (spawned.killed) {
                    return;
                  }
                  rejection = reason;
                  spawned.kill("SIGINT");
                }
              });
            });
          }
          _beforeSpawn(task, args) {
            let rejection;
            this._plugins.exec("spawn.before", void 0, {
              ...pluginContext(task, args),
              kill(reason) {
                rejection = reason || rejection;
              }
            });
            return rejection;
          }
        };
      }
    });
    git_executor_exports = {};
    __export2(git_executor_exports, {
      GitExecutor: () => GitExecutor
    });
    init_git_executor = __esm2({
      "src/lib/runners/git-executor.ts"() {
        "use strict";
        init_git_executor_chain();
        GitExecutor = class {
          constructor(cwd, _scheduler, _plugins) {
            this.cwd = cwd;
            this._scheduler = _scheduler;
            this._plugins = _plugins;
            this._chain = new GitExecutorChain(this, this._scheduler, this._plugins);
          }
          chain() {
            return new GitExecutorChain(this, this._scheduler, this._plugins);
          }
          push(task) {
            return this._chain.push(task);
          }
        };
      }
    });
    init_task_callback = __esm2({
      "src/lib/task-callback.ts"() {
        "use strict";
        init_git_response_error();
        init_utils();
      }
    });
    init_change_working_directory = __esm2({
      "src/lib/tasks/change-working-directory.ts"() {
        "use strict";
        init_utils();
        init_task();
      }
    });
    init_checkout = __esm2({
      "src/lib/tasks/checkout.ts"() {
        "use strict";
        init_utils();
        init_task();
      }
    });
    init_count_objects = __esm2({
      "src/lib/tasks/count-objects.ts"() {
        "use strict";
        init_utils();
        parser2 = new LineParser(
          /([a-z-]+): (\d+)$/,
          (result, [key, value]) => {
            const property = asCamelCase(key);
            if (Object.hasOwn(result, property)) {
              result[property] = asNumber(value);
            }
          }
        );
      }
    });
    init_parse_commit = __esm2({
      "src/lib/parsers/parse-commit.ts"() {
        "use strict";
        init_utils();
        parsers = [
          new LineParser(/^\[([^\s]+)( \([^)]+\))? ([^\]]+)/, (result, [branch, root, commit]) => {
            result.branch = branch;
            result.commit = commit;
            result.root = !!root;
          }),
          new LineParser(/\s*Author:\s(.+)/i, (result, [author]) => {
            const parts = author.split("<");
            const email = parts.pop();
            if (!email || !email.includes("@")) {
              return;
            }
            result.author = {
              email: email.substr(0, email.length - 1),
              name: parts.join("<").trim()
            };
          }),
          new LineParser(
            /(\d+)[^,]*(?:,\s*(\d+)[^,]*)(?:,\s*(\d+))/g,
            (result, [changes, insertions, deletions]) => {
              result.summary.changes = parseInt(changes, 10) || 0;
              result.summary.insertions = parseInt(insertions, 10) || 0;
              result.summary.deletions = parseInt(deletions, 10) || 0;
            }
          ),
          new LineParser(
            /^(\d+)[^,]*(?:,\s*(\d+)[^(]+\(([+-]))?/,
            (result, [changes, lines, direction]) => {
              result.summary.changes = parseInt(changes, 10) || 0;
              const count = parseInt(lines, 10) || 0;
              if (direction === "-") {
                result.summary.deletions = count;
              } else if (direction === "+") {
                result.summary.insertions = count;
              }
            }
          )
        ];
      }
    });
    init_commit = __esm2({
      "src/lib/tasks/commit.ts"() {
        "use strict";
        init_parse_commit();
        init_utils();
        init_task();
      }
    });
    init_first_commit = __esm2({
      "src/lib/tasks/first-commit.ts"() {
        "use strict";
        init_utils();
        init_task();
      }
    });
    init_hash_object = __esm2({
      "src/lib/tasks/hash-object.ts"() {
        "use strict";
        init_task();
      }
    });
    init_InitSummary = __esm2({
      "src/lib/responses/InitSummary.ts"() {
        "use strict";
        InitSummary = class {
          constructor(bare, path, existing, gitDir) {
            this.bare = bare;
            this.path = path;
            this.existing = existing;
            this.gitDir = gitDir;
          }
        };
        initResponseRegex = /^Init.+ repository in (.+)$/;
        reInitResponseRegex = /^Rein.+ in (.+)$/;
      }
    });
    init_init = __esm2({
      "src/lib/tasks/init.ts"() {
        "use strict";
        init_InitSummary();
        bareCommand = "--bare";
      }
    });
    init_log_format = __esm2({
      "src/lib/args/log-format.ts"() {
        "use strict";
        logFormatRegex = /^--(stat|numstat|name-only|name-status)(=|$)/;
      }
    });
    init_DiffSummary = __esm2({
      "src/lib/responses/DiffSummary.ts"() {
        "use strict";
        DiffSummary = class {
          constructor() {
            this.changed = 0;
            this.deletions = 0;
            this.insertions = 0;
            this.files = [];
          }
        };
      }
    });
    init_parse_diff_summary = __esm2({
      "src/lib/parsers/parse-diff-summary.ts"() {
        "use strict";
        init_log_format();
        init_DiffSummary();
        init_diff_name_status();
        init_utils();
        statParser = [
          new LineParser(
            /^(.+)\s+\|\s+(\d+)(\s+[+\-]+)?$/,
            (result, [file, changes, alterations = ""]) => {
              result.files.push({
                file: file.trim(),
                changes: asNumber(changes),
                insertions: alterations.replace(/[^+]/g, "").length,
                deletions: alterations.replace(/[^-]/g, "").length,
                binary: false
              });
            }
          ),
          new LineParser(
            /^(.+) \|\s+Bin ([0-9.]+) -> ([0-9.]+) ([a-z]+)/,
            (result, [file, before, after]) => {
              result.files.push({
                file: file.trim(),
                before: asNumber(before),
                after: asNumber(after),
                binary: true
              });
            }
          ),
          new LineParser(
            /(\d+) files? changed\s*((?:, \d+ [^,]+){0,2})/,
            (result, [changed, summary]) => {
              const inserted = /(\d+) i/.exec(summary);
              const deleted = /(\d+) d/.exec(summary);
              result.changed = asNumber(changed);
              result.insertions = asNumber(inserted?.[1]);
              result.deletions = asNumber(deleted?.[1]);
            }
          )
        ];
        numStatParser = [
          new LineParser(
            /(\d+)\t(\d+)\t(.+)$/,
            (result, [changesInsert, changesDelete, file]) => {
              const insertions = asNumber(changesInsert);
              const deletions = asNumber(changesDelete);
              result.changed++;
              result.insertions += insertions;
              result.deletions += deletions;
              result.files.push({
                file,
                changes: insertions + deletions,
                insertions,
                deletions,
                binary: false
              });
            }
          ),
          new LineParser(/-\t-\t(.+)$/, (result, [file]) => {
            result.changed++;
            result.files.push({
              file,
              after: 0,
              before: 0,
              binary: true
            });
          })
        ];
        nameOnlyParser = [
          new LineParser(/(.+)$/, (result, [file]) => {
            result.changed++;
            result.files.push({
              file,
              changes: 0,
              insertions: 0,
              deletions: 0,
              binary: false
            });
          })
        ];
        nameStatusParser = [
          new LineParser(
            /([ACDMRTUXB])([0-9]{0,3})\t(.[^\t]*)(\t(.[^\t]*))?$/,
            (result, [status, similarity, from, _to, to]) => {
              result.changed++;
              result.files.push({
                file: to ?? from,
                changes: 0,
                insertions: 0,
                deletions: 0,
                binary: false,
                status: orVoid(isDiffNameStatus(status) && status),
                from: orVoid(!!to && from !== to && from),
                similarity: asNumber(similarity)
              });
            }
          )
        ];
        diffSummaryParsers = {
          [
            ""
            /* NONE */
          ]: statParser,
          [
            "--stat"
            /* STAT */
          ]: statParser,
          [
            "--numstat"
            /* NUM_STAT */
          ]: numStatParser,
          [
            "--name-status"
            /* NAME_STATUS */
          ]: nameStatusParser,
          [
            "--name-only"
            /* NAME_ONLY */
          ]: nameOnlyParser
        };
      }
    });
    init_parse_list_log_summary = __esm2({
      "src/lib/parsers/parse-list-log-summary.ts"() {
        "use strict";
        init_utils();
        init_parse_diff_summary();
        init_log_format();
        START_BOUNDARY = "\xF2\xF2\xF2\xF2\xF2\xF2 ";
        COMMIT_BOUNDARY = " \xF2\xF2";
        SPLITTER = " \xF2 ";
        defaultFieldNames = ["hash", "date", "message", "refs", "author_name", "author_email"];
      }
    });
    diff_exports = {};
    __export2(diff_exports, {
      diffSummaryTask: () => diffSummaryTask,
      validateLogFormatConfig: () => validateLogFormatConfig
    });
    init_diff = __esm2({
      "src/lib/tasks/diff.ts"() {
        "use strict";
        init_log_format();
        init_parse_diff_summary();
        init_task();
      }
    });
    init_log = __esm2({
      "src/lib/tasks/log.ts"() {
        "use strict";
        init_log_format();
        init_parse_list_log_summary();
        init_utils();
        init_task();
        init_diff();
        excludeOptions = /* @__PURE__ */ ((excludeOptions2) => {
          excludeOptions2[excludeOptions2["--pretty"] = 0] = "--pretty";
          excludeOptions2[excludeOptions2["max-count"] = 1] = "max-count";
          excludeOptions2[excludeOptions2["maxCount"] = 2] = "maxCount";
          excludeOptions2[excludeOptions2["n"] = 3] = "n";
          excludeOptions2[excludeOptions2["file"] = 4] = "file";
          excludeOptions2[excludeOptions2["format"] = 5] = "format";
          excludeOptions2[excludeOptions2["from"] = 6] = "from";
          excludeOptions2[excludeOptions2["to"] = 7] = "to";
          excludeOptions2[excludeOptions2["splitter"] = 8] = "splitter";
          excludeOptions2[excludeOptions2["symmetric"] = 9] = "symmetric";
          excludeOptions2[excludeOptions2["mailMap"] = 10] = "mailMap";
          excludeOptions2[excludeOptions2["multiLine"] = 11] = "multiLine";
          excludeOptions2[excludeOptions2["strictDate"] = 12] = "strictDate";
          return excludeOptions2;
        })(excludeOptions || {});
      }
    });
    init_MergeSummary = __esm2({
      "src/lib/responses/MergeSummary.ts"() {
        "use strict";
        MergeSummaryConflict = class {
          constructor(reason, file = null, meta) {
            this.reason = reason;
            this.file = file;
            this.meta = meta;
          }
          toString() {
            return `${this.file}:${this.reason}`;
          }
        };
        MergeSummaryDetail = class {
          constructor() {
            this.conflicts = [];
            this.merges = [];
            this.result = "success";
          }
          get failed() {
            return this.conflicts.length > 0;
          }
          get reason() {
            return this.result;
          }
          toString() {
            if (this.conflicts.length) {
              return `CONFLICTS: ${this.conflicts.join(", ")}`;
            }
            return "OK";
          }
        };
      }
    });
    init_PullSummary = __esm2({
      "src/lib/responses/PullSummary.ts"() {
        "use strict";
        PullSummary = class {
          constructor() {
            this.remoteMessages = {
              all: []
            };
            this.created = [];
            this.deleted = [];
            this.files = [];
            this.deletions = {};
            this.insertions = {};
            this.summary = {
              changes: 0,
              deletions: 0,
              insertions: 0
            };
          }
        };
        PullFailedSummary = class {
          constructor() {
            this.remote = "";
            this.hash = {
              local: "",
              remote: ""
            };
            this.branch = {
              local: "",
              remote: ""
            };
            this.message = "";
          }
          toString() {
            return this.message;
          }
        };
      }
    });
    init_parse_remote_objects = __esm2({
      "src/lib/parsers/parse-remote-objects.ts"() {
        "use strict";
        init_utils();
        remoteMessagesObjectParsers = [
          new RemoteLineParser(
            /^remote:\s*(enumerating|counting|compressing) objects: (\d+),/i,
            (result, [action, count]) => {
              const key = action.toLowerCase();
              const enumeration = objectEnumerationResult(result.remoteMessages);
              Object.assign(enumeration, { [key]: asNumber(count) });
            }
          ),
          new RemoteLineParser(
            /^remote:\s*(enumerating|counting|compressing) objects: \d+% \(\d+\/(\d+)\),/i,
            (result, [action, count]) => {
              const key = action.toLowerCase();
              const enumeration = objectEnumerationResult(result.remoteMessages);
              Object.assign(enumeration, { [key]: asNumber(count) });
            }
          ),
          new RemoteLineParser(
            /total ([^,]+), reused ([^,]+), pack-reused (\d+)/i,
            (result, [total, reused, packReused]) => {
              const objects = objectEnumerationResult(result.remoteMessages);
              objects.total = asObjectCount(total);
              objects.reused = asObjectCount(reused);
              objects.packReused = asNumber(packReused);
            }
          )
        ];
      }
    });
    init_parse_remote_messages = __esm2({
      "src/lib/parsers/parse-remote-messages.ts"() {
        "use strict";
        init_utils();
        init_parse_remote_objects();
        parsers2 = [
          new RemoteLineParser(/^remote:\s*(.+)$/, (result, [text2]) => {
            result.remoteMessages.all.push(text2.trim());
            return false;
          }),
          ...remoteMessagesObjectParsers,
          new RemoteLineParser(
            [/create a (?:pull|merge) request/i, /\s(https?:\/\/\S+)$/],
            (result, [pullRequestUrl]) => {
              result.remoteMessages.pullRequestUrl = pullRequestUrl;
            }
          ),
          new RemoteLineParser(
            [/found (\d+) vulnerabilities.+\(([^)]+)\)/i, /\s(https?:\/\/\S+)$/],
            (result, [count, summary, url]) => {
              result.remoteMessages.vulnerabilities = {
                count: asNumber(count),
                summary,
                url
              };
            }
          )
        ];
        RemoteMessageSummary = class {
          constructor() {
            this.all = [];
          }
        };
      }
    });
    init_parse_pull = __esm2({
      "src/lib/parsers/parse-pull.ts"() {
        "use strict";
        init_PullSummary();
        init_utils();
        init_parse_remote_messages();
        FILE_UPDATE_REGEX = /^\s*(.+?)\s+\|\s+\d+\s*(\+*)(-*)/;
        SUMMARY_REGEX = /(\d+)\D+((\d+)\D+\(\+\))?(\D+(\d+)\D+\(-\))?/;
        ACTION_REGEX = /^(create|delete) mode \d+ (.+)/;
        parsers3 = [
          new LineParser(FILE_UPDATE_REGEX, (result, [file, insertions, deletions]) => {
            result.files.push(file);
            if (insertions) {
              result.insertions[file] = insertions.length;
            }
            if (deletions) {
              result.deletions[file] = deletions.length;
            }
          }),
          new LineParser(SUMMARY_REGEX, (result, [changes, , insertions, , deletions]) => {
            if (insertions !== void 0 || deletions !== void 0) {
              result.summary.changes = +changes || 0;
              result.summary.insertions = +insertions || 0;
              result.summary.deletions = +deletions || 0;
              return true;
            }
            return false;
          }),
          new LineParser(ACTION_REGEX, (result, [action, file]) => {
            append(result.files, file);
            append(action === "create" ? result.created : result.deleted, file);
          })
        ];
        errorParsers = [
          new LineParser(/^from\s(.+)$/i, (result, [remote]) => void (result.remote = remote)),
          new LineParser(/^fatal:\s(.+)$/, (result, [message]) => void (result.message = message)),
          new LineParser(
            /([a-z0-9]+)\.\.([a-z0-9]+)\s+(\S+)\s+->\s+(\S+)$/,
            (result, [hashLocal, hashRemote, branchLocal, branchRemote]) => {
              result.branch.local = branchLocal;
              result.hash.local = hashLocal;
              result.branch.remote = branchRemote;
              result.hash.remote = hashRemote;
            }
          )
        ];
        parsePullDetail = (stdOut, stdErr) => {
          return parseStringResponse(new PullSummary(), parsers3, [stdOut, stdErr]);
        };
        parsePullResult = (stdOut, stdErr) => {
          return Object.assign(
            new PullSummary(),
            parsePullDetail(stdOut, stdErr),
            parseRemoteMessages(stdOut, stdErr)
          );
        };
      }
    });
    init_parse_merge = __esm2({
      "src/lib/parsers/parse-merge.ts"() {
        "use strict";
        init_MergeSummary();
        init_utils();
        init_parse_pull();
        parsers4 = [
          new LineParser(/^Auto-merging\s+(.+)$/, (summary, [autoMerge]) => {
            summary.merges.push(autoMerge);
          }),
          new LineParser(/^CONFLICT\s+\((.+)\): Merge conflict in (.+)$/, (summary, [reason, file]) => {
            summary.conflicts.push(new MergeSummaryConflict(reason, file));
          }),
          new LineParser(
            /^CONFLICT\s+\((.+\/delete)\): (.+) deleted in (.+) and/,
            (summary, [reason, file, deleteRef]) => {
              summary.conflicts.push(new MergeSummaryConflict(reason, file, { deleteRef }));
            }
          ),
          new LineParser(/^CONFLICT\s+\((.+)\):/, (summary, [reason]) => {
            summary.conflicts.push(new MergeSummaryConflict(reason, null));
          }),
          new LineParser(/^Automatic merge failed;\s+(.+)$/, (summary, [result]) => {
            summary.result = result;
          })
        ];
        parseMergeResult = (stdOut, stdErr) => {
          return Object.assign(parseMergeDetail(stdOut, stdErr), parsePullResult(stdOut, stdErr));
        };
        parseMergeDetail = (stdOut) => {
          return parseStringResponse(new MergeSummaryDetail(), parsers4, stdOut);
        };
      }
    });
    init_merge = __esm2({
      "src/lib/tasks/merge.ts"() {
        "use strict";
        init_git_response_error();
        init_parse_merge();
        init_task();
      }
    });
    init_parse_push = __esm2({
      "src/lib/parsers/parse-push.ts"() {
        "use strict";
        init_utils();
        init_parse_remote_messages();
        parsers5 = [
          new LineParser(/^Pushing to (.+)$/, (result, [repo]) => {
            result.repo = repo;
          }),
          new LineParser(/^updating local tracking ref '(.+)'/, (result, [local]) => {
            result.ref = {
              ...result.ref || {},
              local
            };
          }),
          new LineParser(/^[=*-]\s+([^:]+):(\S+)\s+\[(.+)]$/, (result, [local, remote, type]) => {
            result.pushed.push(pushResultPushedItem(local, remote, type));
          }),
          new LineParser(
            /^Branch '([^']+)' set up to track remote branch '([^']+)' from '([^']+)'/,
            (result, [local, remote, remoteName]) => {
              result.branch = {
                ...result.branch || {},
                local,
                remote,
                remoteName
              };
            }
          ),
          new LineParser(
            /^([^:]+):(\S+)\s+([a-z0-9]+)\.\.([a-z0-9]+)$/,
            (result, [local, remote, from, to]) => {
              result.update = {
                head: {
                  local,
                  remote
                },
                hash: {
                  from,
                  to
                }
              };
            }
          )
        ];
        parsePushResult = (stdOut, stdErr) => {
          const pushDetail = parsePushDetail(stdOut, stdErr);
          const responseDetail = parseRemoteMessages(stdOut, stdErr);
          return {
            ...pushDetail,
            ...responseDetail
          };
        };
        parsePushDetail = (stdOut, stdErr) => {
          return parseStringResponse({ pushed: [] }, parsers5, [stdOut, stdErr]);
        };
      }
    });
    push_exports = {};
    __export2(push_exports, {
      pushTagsTask: () => pushTagsTask,
      pushTask: () => pushTask
    });
    init_push = __esm2({
      "src/lib/tasks/push.ts"() {
        "use strict";
        init_parse_push();
        init_utils();
      }
    });
    init_show = __esm2({
      "src/lib/tasks/show.ts"() {
        "use strict";
        init_utils();
        init_task();
      }
    });
    init_FileStatusSummary = __esm2({
      "src/lib/responses/FileStatusSummary.ts"() {
        "use strict";
        fromPathRegex = /^(.+)\0(.+)$/;
        FileStatusSummary = class {
          constructor(path, index, working_dir) {
            this.path = path;
            this.index = index;
            this.working_dir = working_dir;
            if (index === "R" || working_dir === "R") {
              const detail = fromPathRegex.exec(path) || [null, path, path];
              this.from = detail[2] || "";
              this.path = detail[1] || "";
            }
          }
        };
      }
    });
    init_StatusSummary = __esm2({
      "src/lib/responses/StatusSummary.ts"() {
        "use strict";
        init_utils();
        init_FileStatusSummary();
        StatusSummary = class {
          constructor() {
            this.not_added = [];
            this.conflicted = [];
            this.created = [];
            this.deleted = [];
            this.ignored = void 0;
            this.modified = [];
            this.renamed = [];
            this.files = [];
            this.staged = [];
            this.ahead = 0;
            this.behind = 0;
            this.current = null;
            this.tracking = null;
            this.detached = false;
            this.isClean = () => {
              return !this.files.length;
            };
          }
        };
        parsers6 = new Map([
          parser3(
            " ",
            "A",
            (result, file) => result.created.push(file)
          ),
          parser3(
            " ",
            "D",
            (result, file) => result.deleted.push(file)
          ),
          parser3(
            " ",
            "M",
            (result, file) => result.modified.push(file)
          ),
          parser3("A", " ", (result, file) => {
            result.created.push(file);
            result.staged.push(file);
          }),
          parser3("A", "M", (result, file) => {
            result.created.push(file);
            result.staged.push(file);
            result.modified.push(file);
          }),
          parser3("D", " ", (result, file) => {
            result.deleted.push(file);
            result.staged.push(file);
          }),
          parser3("M", " ", (result, file) => {
            result.modified.push(file);
            result.staged.push(file);
          }),
          parser3("M", "M", (result, file) => {
            result.modified.push(file);
            result.staged.push(file);
          }),
          parser3("R", " ", (result, file) => {
            result.renamed.push(renamedFile(file));
          }),
          parser3("R", "M", (result, file) => {
            const renamed = renamedFile(file);
            result.renamed.push(renamed);
            result.modified.push(renamed.to);
          }),
          parser3("!", "!", (_result, _file) => {
            (_result.ignored = _result.ignored || []).push(_file);
          }),
          parser3(
            "?",
            "?",
            (result, file) => result.not_added.push(file)
          ),
          ...conflicts(
            "A",
            "A",
            "U"
            /* UNMERGED */
          ),
          ...conflicts(
            "D",
            "D",
            "U"
            /* UNMERGED */
          ),
          ...conflicts(
            "U",
            "A",
            "D",
            "U"
            /* UNMERGED */
          ),
          [
            "##",
            (result, line3) => {
              const aheadReg = /ahead (\d+)/;
              const behindReg = /behind (\d+)/;
              const currentReg = /^(.+?(?=(?:\.{3}|\s|$)))/;
              const trackingReg = /\.{3}(\S*)/;
              const onEmptyBranchReg = /\son\s(\S+?)(?=\.{3}|$)/;
              let regexResult = aheadReg.exec(line3);
              result.ahead = regexResult && +regexResult[1] || 0;
              regexResult = behindReg.exec(line3);
              result.behind = regexResult && +regexResult[1] || 0;
              regexResult = currentReg.exec(line3);
              result.current = filterType(regexResult?.[1], filterString, null);
              regexResult = trackingReg.exec(line3);
              result.tracking = filterType(regexResult?.[1], filterString, null);
              regexResult = onEmptyBranchReg.exec(line3);
              if (regexResult) {
                result.current = filterType(regexResult?.[1], filterString, result.current);
              }
              result.detached = /\(no branch\)/.test(line3);
            }
          ]
        ]);
        parseStatusSummary = function(text2) {
          const lines = text2.split(NULL);
          const status = new StatusSummary();
          for (let i2 = 0, l = lines.length; i2 < l; ) {
            let line3 = lines[i2++].trim();
            if (!line3) {
              continue;
            }
            if (line3.charAt(0) === "R") {
              line3 += NULL + (lines[i2++] || "");
            }
            splitLine(status, line3);
          }
          return status;
        };
      }
    });
    init_status2 = __esm2({
      "src/lib/tasks/status.ts"() {
        "use strict";
        init_StatusSummary();
        ignoredOptions = ["--null", "-z"];
      }
    });
    init_version = __esm2({
      "src/lib/tasks/version.ts"() {
        "use strict";
        init_utils();
        NOT_INSTALLED = "installed=false";
        parsers7 = [
          new LineParser(
            /version (\d+)\.(\d+)\.(\d+)(?:\s*\((.+)\))?/,
            (result, [major, minor, patch, agent = ""]) => {
              Object.assign(
                result,
                versionResponse(asNumber(major), asNumber(minor), asNumber(patch), agent)
              );
            }
          ),
          new LineParser(
            /version (\d+)\.(\d+)\.(\D+)(.+)?$/,
            (result, [major, minor, patch, agent = ""]) => {
              Object.assign(result, versionResponse(asNumber(major), asNumber(minor), patch, agent));
            }
          )
        ];
      }
    });
    init_clone = __esm2({
      "src/lib/tasks/clone.ts"() {
        "use strict";
        init_task();
        init_utils();
        cloneTask = (repo, directory, customArgs) => {
          const commands = ["clone", ...customArgs];
          filterString(repo) && commands.push(c(repo));
          filterString(directory) && commands.push(c(directory));
          return straightThroughStringTask(commands);
        };
        cloneMirrorTask = (repo, directory, customArgs) => {
          append(customArgs, "--mirror");
          return cloneTask(repo, directory, customArgs);
        };
      }
    });
    simple_git_api_exports = {};
    __export2(simple_git_api_exports, {
      SimpleGitApi: () => SimpleGitApi
    });
    init_simple_git_api = __esm2({
      "src/lib/simple-git-api.ts"() {
        "use strict";
        init_task_callback();
        init_change_working_directory();
        init_checkout();
        init_count_objects();
        init_commit();
        init_config2();
        init_first_commit();
        init_grep();
        init_hash_object();
        init_init();
        init_log();
        init_merge();
        init_push();
        init_show();
        init_status2();
        init_task();
        init_version();
        init_utils();
        init_clone();
        SimpleGitApi = class {
          constructor(_executor) {
            this._executor = _executor;
          }
          _runTask(task, then) {
            const chain = this._executor.chain();
            const promise = chain.push(task);
            if (then) {
              taskCallback(task, promise, then);
            }
            return Object.create(this, {
              then: { value: promise.then.bind(promise) },
              catch: { value: promise.catch.bind(promise) },
              _executor: { value: chain }
            });
          }
          add(files) {
            return this._runTask(
              straightThroughStringTask(["add", ...asArray(files)]),
              trailingFunctionArgument(arguments)
            );
          }
          cwd(directory) {
            const next = trailingFunctionArgument(arguments);
            if (typeof directory === "string") {
              return this._runTask(changeWorkingDirectoryTask(directory, this._executor), next);
            }
            if (typeof directory?.path === "string") {
              return this._runTask(
                changeWorkingDirectoryTask(
                  directory.path,
                  directory.root && this._executor || void 0
                ),
                next
              );
            }
            return this._runTask(
              configurationErrorTask("Git.cwd: workingDirectory must be supplied as a string"),
              next
            );
          }
          hashObject(path, write) {
            return this._runTask(
              hashObjectTask(path, write === true),
              trailingFunctionArgument(arguments)
            );
          }
          init(bare) {
            return this._runTask(
              initTask(bare === true, this._executor.cwd, getTrailingOptions(arguments)),
              trailingFunctionArgument(arguments)
            );
          }
          merge() {
            return this._runTask(
              mergeTask(getTrailingOptions(arguments)),
              trailingFunctionArgument(arguments)
            );
          }
          mergeFromTo(remote, branch) {
            if (!(filterString(remote) && filterString(branch))) {
              return this._runTask(
                configurationErrorTask(
                  `Git.mergeFromTo requires that the 'remote' and 'branch' arguments are supplied as strings`
                )
              );
            }
            return this._runTask(
              mergeTask([remote, branch, ...getTrailingOptions(arguments)]),
              trailingFunctionArgument(arguments, false)
            );
          }
          outputHandler(handler) {
            this._executor.outputHandler = handler;
            return this;
          }
          push() {
            const task = pushTask(
              {
                remote: filterType(arguments[0], filterString),
                branch: filterType(arguments[1], filterString)
              },
              getTrailingOptions(arguments)
            );
            return this._runTask(task, trailingFunctionArgument(arguments));
          }
          stash() {
            return this._runTask(
              straightThroughStringTask(["stash", ...getTrailingOptions(arguments)]),
              trailingFunctionArgument(arguments)
            );
          }
          status() {
            return this._runTask(
              statusTask(getTrailingOptions(arguments)),
              trailingFunctionArgument(arguments)
            );
          }
        };
        Object.assign(
          SimpleGitApi.prototype,
          checkout_default(),
          clone_default(),
          commit_default(),
          config_default(),
          count_objects_default(),
          first_commit_default(),
          grep_default(),
          log_default(),
          show_default(),
          version_default()
        );
      }
    });
    scheduler_exports = {};
    __export2(scheduler_exports, {
      Scheduler: () => Scheduler
    });
    init_scheduler = __esm2({
      "src/lib/runners/scheduler.ts"() {
        "use strict";
        init_utils();
        init_git_logger();
        createScheduledTask = /* @__PURE__ */ (() => {
          let id = 0;
          return () => {
            id++;
            const { promise, done } = (0, import_promise_deferred.createDeferred)();
            return {
              promise,
              done,
              id
            };
          };
        })();
        Scheduler = class {
          constructor(concurrency = 2) {
            this.concurrency = concurrency;
            this.logger = createLogger("", "scheduler");
            this.pending = [];
            this.running = [];
            this.logger(`Constructed, concurrency=%s`, concurrency);
          }
          schedule() {
            if (!this.pending.length || this.running.length >= this.concurrency) {
              this.logger(
                `Schedule attempt ignored, pending=%s running=%s concurrency=%s`,
                this.pending.length,
                this.running.length,
                this.concurrency
              );
              return;
            }
            const task = append(this.running, this.pending.shift());
            this.logger(`Attempting id=%s`, task.id);
            task.done(() => {
              this.logger(`Completing id=`, task.id);
              remove(this.running, task);
              this.schedule();
            });
          }
          next() {
            const { promise, id } = append(this.pending, createScheduledTask());
            this.logger(`Scheduling id=%s`, id);
            this.schedule();
            return promise;
          }
        };
      }
    });
    apply_patch_exports = {};
    __export2(apply_patch_exports, {
      applyPatchTask: () => applyPatchTask
    });
    init_apply_patch = __esm2({
      "src/lib/tasks/apply-patch.ts"() {
        "use strict";
        init_task();
      }
    });
    init_BranchDeleteSummary = __esm2({
      "src/lib/responses/BranchDeleteSummary.ts"() {
        "use strict";
        BranchDeletionBatch = class {
          constructor() {
            this.all = [];
            this.branches = {};
            this.errors = [];
          }
          get success() {
            return !this.errors.length;
          }
        };
      }
    });
    init_parse_branch_delete = __esm2({
      "src/lib/parsers/parse-branch-delete.ts"() {
        "use strict";
        init_BranchDeleteSummary();
        init_utils();
        deleteSuccessRegex = /(\S+)\s+\(\S+\s([^)]+)\)/;
        deleteErrorRegex = /^error[^']+'([^']+)'/m;
        parsers8 = [
          new LineParser(deleteSuccessRegex, (result, [branch, hash]) => {
            const deletion = branchDeletionSuccess(branch, hash);
            result.all.push(deletion);
            result.branches[branch] = deletion;
          }),
          new LineParser(deleteErrorRegex, (result, [branch]) => {
            const deletion = branchDeletionFailure(branch);
            result.errors.push(deletion);
            result.all.push(deletion);
            result.branches[branch] = deletion;
          })
        ];
        parseBranchDeletions = (stdOut, stdErr) => {
          return parseStringResponse(new BranchDeletionBatch(), parsers8, [stdOut, stdErr]);
        };
      }
    });
    init_BranchSummary = __esm2({
      "src/lib/responses/BranchSummary.ts"() {
        "use strict";
        BranchSummaryResult = class {
          constructor() {
            this.all = [];
            this.branches = {};
            this.current = "";
            this.detached = false;
          }
          push(status, detached, name, commit, label) {
            if (status === "*") {
              this.detached = detached;
              this.current = name;
            }
            this.all.push(name);
            this.branches[name] = {
              current: status === "*",
              linkedWorkTree: status === "+",
              name,
              commit,
              label
            };
          }
        };
      }
    });
    init_parse_branch = __esm2({
      "src/lib/parsers/parse-branch.ts"() {
        "use strict";
        init_BranchSummary();
        init_utils();
        parsers9 = [
          new LineParser(
            /^([*+]\s)?\((?:HEAD )?detached (?:from|at) (\S+)\)\s+([a-z0-9]+)\s(.*)$/,
            (result, [current, name, commit, label]) => {
              result.push(branchStatus(current), true, name, commit, label);
            }
          ),
          new LineParser(
            /^([*+]\s)?(\S+)\s+([a-z0-9]+)\s?(.*)$/s,
            (result, [current, name, commit, label]) => {
              result.push(branchStatus(current), false, name, commit, label);
            }
          )
        ];
        currentBranchParser = new LineParser(/^(\S+)$/s, (result, [name]) => {
          result.push("*", false, name, "", "");
        });
      }
    });
    branch_exports = {};
    __export2(branch_exports, {
      branchLocalTask: () => branchLocalTask,
      branchTask: () => branchTask,
      containsDeleteBranchCommand: () => containsDeleteBranchCommand,
      deleteBranchTask: () => deleteBranchTask,
      deleteBranchesTask: () => deleteBranchesTask
    });
    init_branch = __esm2({
      "src/lib/tasks/branch.ts"() {
        "use strict";
        init_git_response_error();
        init_parse_branch_delete();
        init_parse_branch();
        init_utils();
      }
    });
    init_CheckIgnore = __esm2({
      "src/lib/responses/CheckIgnore.ts"() {
        "use strict";
        parseCheckIgnore = (text2) => {
          return text2.split(/\n/g).map(toPath).filter(Boolean);
        };
      }
    });
    check_ignore_exports = {};
    __export2(check_ignore_exports, {
      checkIgnoreTask: () => checkIgnoreTask
    });
    init_check_ignore = __esm2({
      "src/lib/tasks/check-ignore.ts"() {
        "use strict";
        init_CheckIgnore();
      }
    });
    init_parse_fetch = __esm2({
      "src/lib/parsers/parse-fetch.ts"() {
        "use strict";
        init_utils();
        parsers10 = [
          new LineParser(/From (.+)$/, (result, [remote]) => {
            result.remote = remote;
          }),
          new LineParser(/\* \[new branch]\s+(\S+)\s*-> (.+)$/, (result, [name, tracking]) => {
            result.branches.push({
              name,
              tracking
            });
          }),
          new LineParser(/\* \[new tag]\s+(\S+)\s*-> (.+)$/, (result, [name, tracking]) => {
            result.tags.push({
              name,
              tracking
            });
          }),
          new LineParser(/- \[deleted]\s+\S+\s*-> (.+)$/, (result, [tracking]) => {
            result.deleted.push({
              tracking
            });
          }),
          new LineParser(
            /\s*([^.]+)\.\.(\S+)\s+(\S+)\s*-> (.+)$/,
            (result, [from, to, name, tracking]) => {
              result.updated.push({
                name,
                tracking,
                to,
                from
              });
            }
          )
        ];
      }
    });
    fetch_exports = {};
    __export2(fetch_exports, {
      fetchTask: () => fetchTask
    });
    init_fetch = __esm2({
      "src/lib/tasks/fetch.ts"() {
        "use strict";
        init_parse_fetch();
        init_task();
      }
    });
    init_parse_move = __esm2({
      "src/lib/parsers/parse-move.ts"() {
        "use strict";
        init_utils();
        parsers11 = [
          new LineParser(/^Renaming (.+) to (.+)$/, (result, [from, to]) => {
            result.moves.push({ from, to });
          })
        ];
      }
    });
    move_exports = {};
    __export2(move_exports, {
      moveTask: () => moveTask
    });
    init_move = __esm2({
      "src/lib/tasks/move.ts"() {
        "use strict";
        init_parse_move();
        init_utils();
      }
    });
    pull_exports = {};
    __export2(pull_exports, {
      pullTask: () => pullTask
    });
    init_pull = __esm2({
      "src/lib/tasks/pull.ts"() {
        "use strict";
        init_git_response_error();
        init_parse_pull();
        init_utils();
      }
    });
    init_GetRemoteSummary = __esm2({
      "src/lib/responses/GetRemoteSummary.ts"() {
        "use strict";
        init_utils();
      }
    });
    remote_exports = {};
    __export2(remote_exports, {
      addRemoteTask: () => addRemoteTask,
      getRemotesTask: () => getRemotesTask,
      listRemotesTask: () => listRemotesTask,
      remoteTask: () => remoteTask,
      removeRemoteTask: () => removeRemoteTask
    });
    init_remote = __esm2({
      "src/lib/tasks/remote.ts"() {
        "use strict";
        init_GetRemoteSummary();
        init_task();
      }
    });
    stash_list_exports = {};
    __export2(stash_list_exports, {
      stashListTask: () => stashListTask
    });
    init_stash_list = __esm2({
      "src/lib/tasks/stash-list.ts"() {
        "use strict";
        init_log_format();
        init_parse_list_log_summary();
        init_diff();
        init_log();
      }
    });
    sub_module_exports = {};
    __export2(sub_module_exports, {
      addSubModuleTask: () => addSubModuleTask,
      initSubModuleTask: () => initSubModuleTask,
      subModuleTask: () => subModuleTask,
      updateSubModuleTask: () => updateSubModuleTask
    });
    init_sub_module = __esm2({
      "src/lib/tasks/sub-module.ts"() {
        "use strict";
        init_task();
      }
    });
    init_TagList = __esm2({
      "src/lib/responses/TagList.ts"() {
        "use strict";
        TagList = class {
          constructor(all, latest) {
            this.all = all;
            this.latest = latest;
          }
        };
        parseTagList = function(data, customSort = false) {
          const tags = data.split("\n").map(trimmed).filter(Boolean);
          if (!customSort) {
            tags.sort(function(tagA, tagB) {
              const partsA = tagA.split(".");
              const partsB = tagB.split(".");
              if (partsA.length === 1 || partsB.length === 1) {
                return singleSorted(toNumber(partsA[0]), toNumber(partsB[0]));
              }
              for (let i2 = 0, l = Math.max(partsA.length, partsB.length); i2 < l; i2++) {
                const diff = sorted(toNumber(partsA[i2]), toNumber(partsB[i2]));
                if (diff) {
                  return diff;
                }
              }
              return 0;
            });
          }
          const latest = customSort ? tags[0] : [...tags].reverse().find((tag) => tag.indexOf(".") >= 0);
          return new TagList(tags, latest);
        };
      }
    });
    tag_exports = {};
    __export2(tag_exports, {
      addAnnotatedTagTask: () => addAnnotatedTagTask,
      addTagTask: () => addTagTask,
      tagListTask: () => tagListTask
    });
    init_tag = __esm2({
      "src/lib/tasks/tag.ts"() {
        "use strict";
        init_TagList();
      }
    });
    require_git = __commonJS2({
      "src/git.js"(exports, module) {
        "use strict";
        var { GitExecutor: GitExecutor2 } = (init_git_executor(), __toCommonJS(git_executor_exports));
        var { SimpleGitApi: SimpleGitApi2 } = (init_simple_git_api(), __toCommonJS(simple_git_api_exports));
        var { Scheduler: Scheduler2 } = (init_scheduler(), __toCommonJS(scheduler_exports));
        var { adhocExecTask: adhocExecTask2, configurationErrorTask: configurationErrorTask2 } = (init_task(), __toCommonJS(task_exports));
        var {
          asArray: asArray22,
          filterArray: filterArray2,
          filterPrimitives: filterPrimitives2,
          filterString: filterString2,
          filterStringOrStringArray: filterStringOrStringArray2,
          filterType: filterType2,
          getTrailingOptions: getTrailingOptions2,
          trailingFunctionArgument: trailingFunctionArgument2,
          trailingOptionsArgument: trailingOptionsArgument2
        } = (init_utils(), __toCommonJS(utils_exports));
        var { applyPatchTask: applyPatchTask2 } = (init_apply_patch(), __toCommonJS(apply_patch_exports));
        var {
          branchTask: branchTask2,
          branchLocalTask: branchLocalTask2,
          deleteBranchesTask: deleteBranchesTask2,
          deleteBranchTask: deleteBranchTask2
        } = (init_branch(), __toCommonJS(branch_exports));
        var { checkIgnoreTask: checkIgnoreTask2 } = (init_check_ignore(), __toCommonJS(check_ignore_exports));
        var { checkIsRepoTask: checkIsRepoTask2 } = (init_check_is_repo(), __toCommonJS(check_is_repo_exports));
        var { cleanWithOptionsTask: cleanWithOptionsTask2, isCleanOptionsArray: isCleanOptionsArray2 } = (init_clean(), __toCommonJS(clean_exports));
        var { diffSummaryTask: diffSummaryTask2 } = (init_diff(), __toCommonJS(diff_exports));
        var { fetchTask: fetchTask2 } = (init_fetch(), __toCommonJS(fetch_exports));
        var { moveTask: moveTask2 } = (init_move(), __toCommonJS(move_exports));
        var { pullTask: pullTask2 } = (init_pull(), __toCommonJS(pull_exports));
        var { pushTagsTask: pushTagsTask2 } = (init_push(), __toCommonJS(push_exports));
        var {
          addRemoteTask: addRemoteTask2,
          getRemotesTask: getRemotesTask2,
          listRemotesTask: listRemotesTask2,
          remoteTask: remoteTask2,
          removeRemoteTask: removeRemoteTask2
        } = (init_remote(), __toCommonJS(remote_exports));
        var { getResetMode: getResetMode2, resetTask: resetTask2 } = (init_reset(), __toCommonJS(reset_exports));
        var { stashListTask: stashListTask2 } = (init_stash_list(), __toCommonJS(stash_list_exports));
        var {
          addSubModuleTask: addSubModuleTask2,
          initSubModuleTask: initSubModuleTask2,
          subModuleTask: subModuleTask2,
          updateSubModuleTask: updateSubModuleTask2
        } = (init_sub_module(), __toCommonJS(sub_module_exports));
        var { addAnnotatedTagTask: addAnnotatedTagTask2, addTagTask: addTagTask2, tagListTask: tagListTask2 } = (init_tag(), __toCommonJS(tag_exports));
        var { straightThroughBufferTask: straightThroughBufferTask2, straightThroughStringTask: straightThroughStringTask2 } = (init_task(), __toCommonJS(task_exports));
        function Git2(options, plugins) {
          this._plugins = plugins;
          this._executor = new GitExecutor2(
            options.baseDir,
            new Scheduler2(options.maxConcurrentProcesses),
            plugins
          );
          this._trimmed = options.trimmed;
        }
        (Git2.prototype = Object.create(SimpleGitApi2.prototype)).constructor = Git2;
        Git2.prototype.customBinary = function(command) {
          this._plugins.reconfigure("binary", command);
          return this;
        };
        Git2.prototype.env = function(name, value) {
          if (arguments.length === 1 && typeof name === "object") {
            this._executor.env = name;
          } else {
            (this._executor.env = this._executor.env || {})[name] = value;
          }
          return this;
        };
        Git2.prototype.stashList = function(options) {
          return this._runTask(
            stashListTask2(
              trailingOptionsArgument2(arguments) || {},
              filterArray2(options) && options || []
            ),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.mv = function(from, to) {
          return this._runTask(moveTask2(from, to), trailingFunctionArgument2(arguments));
        };
        Git2.prototype.checkoutLatestTag = function(then) {
          var git = this;
          return this.pull(function() {
            git.tags(function(err, tags) {
              git.checkout(tags.latest, then);
            });
          });
        };
        Git2.prototype.pull = function(remote, branch, options, then) {
          return this._runTask(
            pullTask2(
              filterType2(remote, filterString2),
              filterType2(branch, filterString2),
              getTrailingOptions2(arguments)
            ),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.fetch = function(remote, branch) {
          return this._runTask(
            fetchTask2(
              filterType2(remote, filterString2),
              filterType2(branch, filterString2),
              getTrailingOptions2(arguments)
            ),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.silent = function(silence) {
          return this._runTask(
            adhocExecTask2(
              () => console.warn(
                "simple-git deprecation notice: git.silent: logging should be configured using the `debug` library / `DEBUG` environment variable, this method will be removed."
              )
            )
          );
        };
        Git2.prototype.tags = function(options, then) {
          return this._runTask(
            tagListTask2(getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.rebase = function() {
          return this._runTask(
            straightThroughStringTask2(["rebase", ...getTrailingOptions2(arguments)]),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.reset = function(mode) {
          return this._runTask(
            resetTask2(getResetMode2(mode), getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.revert = function(commit) {
          const next = trailingFunctionArgument2(arguments);
          if (typeof commit !== "string") {
            return this._runTask(configurationErrorTask2("Commit must be a string"), next);
          }
          return this._runTask(
            straightThroughStringTask2(["revert", ...getTrailingOptions2(arguments, 0, true), commit]),
            next
          );
        };
        Git2.prototype.addTag = function(name) {
          const task = typeof name === "string" ? addTagTask2(name) : configurationErrorTask2("Git.addTag requires a tag name");
          return this._runTask(task, trailingFunctionArgument2(arguments));
        };
        Git2.prototype.addAnnotatedTag = function(tagName, tagMessage) {
          return this._runTask(
            addAnnotatedTagTask2(tagName, tagMessage),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.deleteLocalBranch = function(branchName, forceDelete, then) {
          return this._runTask(
            deleteBranchTask2(branchName, typeof forceDelete === "boolean" ? forceDelete : false),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.deleteLocalBranches = function(branchNames, forceDelete, then) {
          return this._runTask(
            deleteBranchesTask2(branchNames, typeof forceDelete === "boolean" ? forceDelete : false),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.branch = function(options, then) {
          return this._runTask(
            branchTask2(getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.branchLocal = function(then) {
          return this._runTask(branchLocalTask2(), trailingFunctionArgument2(arguments));
        };
        Git2.prototype.raw = function(commands) {
          const createRestCommands = !Array.isArray(commands);
          const command = [].slice.call(createRestCommands ? arguments : commands, 0);
          for (let i2 = 0; i2 < command.length && createRestCommands; i2++) {
            if (!filterPrimitives2(command[i2])) {
              command.splice(i2, command.length - i2);
              break;
            }
          }
          command.push(...getTrailingOptions2(arguments, 0, true));
          var next = trailingFunctionArgument2(arguments);
          if (!command.length) {
            return this._runTask(
              configurationErrorTask2("Raw: must supply one or more command to execute"),
              next
            );
          }
          return this._runTask(straightThroughStringTask2(command, this._trimmed), next);
        };
        Git2.prototype.submoduleAdd = function(repo, path, then) {
          return this._runTask(addSubModuleTask2(repo, path), trailingFunctionArgument2(arguments));
        };
        Git2.prototype.submoduleUpdate = function(args, then) {
          return this._runTask(
            updateSubModuleTask2(getTrailingOptions2(arguments, true)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.submoduleInit = function(args, then) {
          return this._runTask(
            initSubModuleTask2(getTrailingOptions2(arguments, true)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.subModule = function(options, then) {
          return this._runTask(
            subModuleTask2(getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.listRemote = function() {
          return this._runTask(
            listRemotesTask2(getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.addRemote = function(remoteName, remoteRepo, then) {
          return this._runTask(
            addRemoteTask2(remoteName, remoteRepo, getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.removeRemote = function(remoteName, then) {
          return this._runTask(removeRemoteTask2(remoteName), trailingFunctionArgument2(arguments));
        };
        Git2.prototype.getRemotes = function(verbose, then) {
          return this._runTask(getRemotesTask2(verbose === true), trailingFunctionArgument2(arguments));
        };
        Git2.prototype.remote = function(options, then) {
          return this._runTask(
            remoteTask2(getTrailingOptions2(arguments)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.tag = function(options, then) {
          const command = getTrailingOptions2(arguments);
          if (command[0] !== "tag") {
            command.unshift("tag");
          }
          return this._runTask(straightThroughStringTask2(command), trailingFunctionArgument2(arguments));
        };
        Git2.prototype.updateServerInfo = function(then) {
          return this._runTask(
            straightThroughStringTask2(["update-server-info"]),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.pushTags = function(remote, then) {
          const task = pushTagsTask2(
            { remote: filterType2(remote, filterString2) },
            getTrailingOptions2(arguments)
          );
          return this._runTask(task, trailingFunctionArgument2(arguments));
        };
        Git2.prototype.rm = function(files) {
          return this._runTask(
            straightThroughStringTask2(["rm", "-f", ...asArray22(files)]),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.rmKeepLocal = function(files) {
          return this._runTask(
            straightThroughStringTask2(["rm", "--cached", ...asArray22(files)]),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.catFile = function(options, then) {
          return this._catFile("utf-8", arguments);
        };
        Git2.prototype.binaryCatFile = function() {
          return this._catFile("buffer", arguments);
        };
        Git2.prototype._catFile = function(format, args) {
          var handler = trailingFunctionArgument2(args);
          var command = ["cat-file"];
          var options = args[0];
          if (typeof options === "string") {
            return this._runTask(
              configurationErrorTask2("Git.catFile: options must be supplied as an array of strings"),
              handler
            );
          }
          if (Array.isArray(options)) {
            command.push.apply(command, options);
          }
          const task = format === "buffer" ? straightThroughBufferTask2(command) : straightThroughStringTask2(command);
          return this._runTask(task, handler);
        };
        Git2.prototype.diff = function(options, then) {
          const task = filterString2(options) ? configurationErrorTask2(
            "git.diff: supplying options as a single string is no longer supported, switch to an array of strings"
          ) : straightThroughStringTask2(["diff", ...getTrailingOptions2(arguments)]);
          return this._runTask(task, trailingFunctionArgument2(arguments));
        };
        Git2.prototype.diffSummary = function() {
          return this._runTask(
            diffSummaryTask2(getTrailingOptions2(arguments, 1)),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.applyPatch = function(patches) {
          const task = !filterStringOrStringArray2(patches) ? configurationErrorTask2(
            `git.applyPatch requires one or more string patches as the first argument`
          ) : applyPatchTask2(asArray22(patches), getTrailingOptions2([].slice.call(arguments, 1)));
          return this._runTask(task, trailingFunctionArgument2(arguments));
        };
        Git2.prototype.revparse = function() {
          const commands = ["rev-parse", ...getTrailingOptions2(arguments, true)];
          return this._runTask(
            straightThroughStringTask2(commands, true),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.clean = function(mode, options, then) {
          const usingCleanOptionsArray = isCleanOptionsArray2(mode);
          const cleanMode = usingCleanOptionsArray && mode.join("") || filterType2(mode, filterString2) || "";
          const customArgs = getTrailingOptions2([].slice.call(arguments, usingCleanOptionsArray ? 1 : 0));
          return this._runTask(
            cleanWithOptionsTask2(cleanMode, customArgs),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.exec = function(then) {
          const task = {
            commands: [],
            format: "utf-8",
            parser() {
              if (typeof then === "function") {
                then();
              }
            }
          };
          return this._runTask(task);
        };
        Git2.prototype.clearQueue = function() {
          return this._runTask(
            adhocExecTask2(
              () => console.warn(
                "simple-git deprecation notice: clearQueue() is deprecated and will be removed, switch to using the abortPlugin instead."
              )
            )
          );
        };
        Git2.prototype.checkIgnore = function(pathnames, then) {
          return this._runTask(
            checkIgnoreTask2(asArray22(filterType2(pathnames, filterStringOrStringArray2, []))),
            trailingFunctionArgument2(arguments)
          );
        };
        Git2.prototype.checkIsRepo = function(checkType, then) {
          return this._runTask(
            checkIsRepoTask2(filterType2(checkType, filterString2)),
            trailingFunctionArgument2(arguments)
          );
        };
        module.exports = Git2;
      }
    });
    init_git_error();
    GitConstructError = class extends GitError {
      constructor(config, message) {
        super(void 0, message);
        this.config = config;
      }
    };
    init_git_error();
    init_git_error();
    GitPluginError = class extends GitError {
      constructor(task, plugin, message) {
        super(task, message);
        this.task = task;
        this.plugin = plugin;
        Object.setPrototypeOf(this, new.target.prototype);
      }
    };
    init_git_response_error();
    init_task_configuration_error();
    init_check_is_repo();
    init_clean();
    init_config2();
    init_diff_name_status();
    init_grep();
    init_reset();
    init_utils();
    init_utils();
    never = (0, import_promise_deferred2.deferred)().promise;
    init_utils();
    WRONG_NUMBER_ERR = `Invalid value supplied for custom binary, requires a single string or an array containing either one or two strings`;
    WRONG_CHARS_ERR = `Invalid value supplied for custom binary, restricted characters must be removed or supply the unsafe.allowUnsafeCustomBinary option`;
    init_git_error();
    init_utils();
    PluginStore = class {
      constructor() {
        this.plugins = /* @__PURE__ */ new Set();
        this.events = new EventEmitter();
      }
      on(type, listener) {
        this.events.on(type, listener);
      }
      reconfigure(type, data) {
        this.events.emit(type, data);
      }
      append(type, action) {
        const plugin = append(this.plugins, { type, action });
        return () => this.plugins.delete(plugin);
      }
      add(plugin) {
        const plugins = [];
        asArray(plugin).forEach((plugin2) => plugin2 && this.plugins.add(append(plugins, plugin2)));
        return () => {
          plugins.forEach((plugin2) => this.plugins.delete(plugin2));
        };
      }
      exec(type, data, context) {
        let output = data;
        const contextual = Object.freeze(Object.create(context));
        for (const plugin of this.plugins) {
          if (plugin.type === type) {
            output = plugin.action(output, contextual);
          }
        }
        return output;
      }
    };
    init_utils();
    init_utils();
    init_utils();
    Git = require_git();
    init_git_response_error();
    simpleGit = gitInstanceFactory;
  }
});

// src/_shared/project-identity.ts
import { spawnSync as spawnSync2 } from "node:child_process";
function canonicalProjectId(remoteUrl) {
  const s0 = (remoteUrl ?? "").trim();
  if (!s0) return null;
  let host;
  let path;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s0)) {
    let rest = s0.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "");
    rest = rest.replace(/^[^@/]+@/, "");
    const slash = rest.indexOf("/");
    if (slash < 0) return null;
    host = rest.slice(0, slash);
    path = rest.slice(slash + 1);
  } else {
    const m = s0.match(/^(?:[^@/]+@)?([^/:]+):(.+)$/);
    if (!m) return null;
    if (/^\d+$/.test(m[2].split("/")[0])) return null;
    host = m[1];
    path = m[2];
  }
  host = host.replace(/:\d+$/, "").toLowerCase();
  path = path.replace(/^\/+/, "").replace(/\/+$/, "").replace(/\.git$/i, "");
  if (!host || !path) return null;
  return `${host}/${path}`;
}
function projectSlugFromRemote(remoteUrl) {
  const id = canonicalProjectId(remoteUrl);
  if (!id) return null;
  return id.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
function defaultGetRemoteSync(dir) {
  const r2 = spawnSync2("git", ["-C", dir, "config", "--get", "remote.origin.url"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 3e3
  });
  if (r2.status !== 0) return null;
  const v = (r2.stdout ?? "").trim();
  return v ? v : null;
}
function resolveProjectIdSync(cwdOrRoot, getRemote = defaultGetRemoteSync) {
  let remote = null;
  try {
    remote = getRemote(cwdOrRoot);
  } catch {
    remote = null;
  }
  const slug = projectSlugFromRemote(remote);
  if (slug) return { slug, source: "remote", canonical: canonicalProjectId(remote) };
  return { slug: projectSlugFromPath(cwdOrRoot), source: "path", canonical: null };
}
function cachedProjectSlug(dir) {
  const hit = _slugCache.get(dir);
  if (hit !== void 0) return hit;
  const slug = resolveProjectIdSync(dir).slug;
  _slugCache.set(dir, slug);
  return slug;
}
var _slugCache;
var init_project_identity = __esm({
  "src/_shared/project-identity.ts"() {
    "use strict";
    init_esm();
    init_slug();
    _slugCache = /* @__PURE__ */ new Map();
  }
});

// src/_shared/project-resolve.ts
function resolveProjectFromCwd(cwd, repoPath) {
  const indexFile = loadIndex(repoPath);
  return resolveProjectFromCwdWithIndex(cwd, indexFile.entries);
}
function resolveProjectFromCwdWithIndex(cwd, entries) {
  const candidates = [];
  const remoteSlug = resolveProjectIdSync(cwd).slug;
  candidates.push(remoteSlug);
  const pathSlug = projectSlugFromPath(cwd);
  if (pathSlug !== remoteSlug) candidates.push(pathSlug);
  for (const cand of candidates) {
    for (const e of Object.values(entries)) {
      if (e.project === cand) return cand;
    }
  }
  for (const e of Object.values(entries)) {
    if (e.projectRaw === cwd) return e.project;
  }
  return null;
}
var init_project_resolve = __esm({
  "src/_shared/project-resolve.ts"() {
    "use strict";
    init_index_store();
    init_slug();
    init_project_identity();
  }
});

// src/commands/prepare.ts
var prepare_exports = {};
__export(prepare_exports, {
  buildPreparePayload: () => buildPreparePayload,
  prepareCmd: () => prepareCmd
});
import { readFileSync as readFileSync8, existsSync as existsSync9 } from "node:fs";
import { join as join12 } from "node:path";
function buildPreparePayload(opts = {}) {
  const cfg = readPluginConfig();
  const indexFile = loadIndex(cfg.repoPath);
  let projectFilter = opts.project?.trim() || null;
  if (!projectFilter && opts.cwd) {
    projectFilter = resolveProjectFromCwdWithIndex(opts.cwd, indexFile.entries);
    if (!projectFilter) {
      throw new Error(
        `no synced sessions found for cwd '${opts.cwd}' (derived slug '${projectSlugFromPath(opts.cwd)}'). Run \`memarium sync\` first or pass --project explicitly.`
      );
    }
  }
  const consumed = consumedSessions(cfg.repoPath);
  const meta = {
    totalSessionsInIndex: 0,
    sessionsAlreadyDigested: 0,
    sessionsFilteredByProject: 0,
    sessionsFilteredAsPseudoProject: 0,
    sessionsFilteredAsMemariumMeta: 0,
    newSessionsCount: 0
  };
  const newSessions = [];
  const filteredMetaSessions = [];
  for (const entry of Object.values(indexFile.entries)) {
    meta.totalSessionsInIndex++;
    if (consumed.has(entry.sessionId)) {
      meta.sessionsAlreadyDigested++;
      continue;
    }
    if (!isRealProjectPath(entry.project)) {
      meta.sessionsFilteredAsPseudoProject++;
      continue;
    }
    if (projectFilter && entry.project !== projectFilter) {
      meta.sessionsFilteredByProject++;
      continue;
    }
    const mdRel = mdPathFor(entry);
    const mdAbs = join12(cfg.repoPath, mdRel);
    if (!existsSync9(mdAbs)) {
      continue;
    }
    const mdBody = readFileSync8(mdAbs, "utf8");
    if (isMemariumMetaSession(mdBody)) {
      meta.sessionsFilteredAsMemariumMeta++;
      filteredMetaSessions.push(entry.sessionId);
      continue;
    }
    const signals = extractSessionSignals(mdBody);
    newSessions.push({
      sessionId: entry.sessionId,
      shortId: entry.shortId,
      tool: entry.tool,
      project: entry.project,
      startedAt: entry.startedAt,
      endedAt: entry.endedAt,
      nameSlug: entry.nameSlug,
      displayName: entry.displayName,
      mdPath: mdRel,
      preview: signals.preview,
      insightScore: signals.insightScore
    });
  }
  newSessions.sort((a, b2) => a.endedAt < b2.endedAt ? -1 : a.endedAt > b2.endedAt ? 1 : 0);
  meta.newSessionsCount = newSessions.length;
  const existingEpisodes = {};
  for (const e of Object.values(loadMemoryIndex(cfg.repoPath).entries)) {
    if (!e || typeof e !== "object") continue;
    const ep = e;
    if (ep.type === "episodic" && ep.status === "active" && typeof ep.project === "string" && typeof ep.id === "string") {
      (existingEpisodes[ep.project] ??= []).push(ep.id);
    }
  }
  for (const list of Object.values(existingEpisodes)) list.sort();
  return {
    project: projectFilter,
    newSessions,
    existingEpisodes,
    filteredMetaSessions,
    meta
  };
}
function mdPathFor(entry) {
  return entry.relativePath.replace(/\.raw\.json(\.enc)?$/, `.md`);
}
async function prepareCmd(opts) {
  const payload = buildPreparePayload(opts);
  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
}
var init_prepare = __esm({
  "src/commands/prepare.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store();
    init_index_store2();
    init_consumed();
    init_session_signal();
    init_project_filter();
    init_slug();
    init_project_resolve();
  }
});

// node_modules/chalk/source/vendor/ansi-styles/index.js
function assembleStyles() {
  const codes = /* @__PURE__ */ new Map();
  for (const [groupName, group] of Object.entries(styles)) {
    for (const [styleName, style] of Object.entries(group)) {
      styles[styleName] = {
        open: `\x1B[${style[0]}m`,
        close: `\x1B[${style[1]}m`
      };
      group[styleName] = styles[styleName];
      codes.set(style[0], style[1]);
    }
    Object.defineProperty(styles, groupName, {
      value: group,
      enumerable: false
    });
  }
  Object.defineProperty(styles, "codes", {
    value: codes,
    enumerable: false
  });
  styles.color.close = "\x1B[39m";
  styles.bgColor.close = "\x1B[49m";
  styles.color.ansi = wrapAnsi16();
  styles.color.ansi256 = wrapAnsi256();
  styles.color.ansi16m = wrapAnsi16m();
  styles.bgColor.ansi = wrapAnsi16(ANSI_BACKGROUND_OFFSET);
  styles.bgColor.ansi256 = wrapAnsi256(ANSI_BACKGROUND_OFFSET);
  styles.bgColor.ansi16m = wrapAnsi16m(ANSI_BACKGROUND_OFFSET);
  Object.defineProperties(styles, {
    rgbToAnsi256: {
      value(red, green, blue) {
        if (red === green && green === blue) {
          if (red < 8) {
            return 16;
          }
          if (red > 248) {
            return 231;
          }
          return Math.round((red - 8) / 247 * 24) + 232;
        }
        return 16 + 36 * Math.round(red / 255 * 5) + 6 * Math.round(green / 255 * 5) + Math.round(blue / 255 * 5);
      },
      enumerable: false
    },
    hexToRgb: {
      value(hex) {
        const matches = /[a-f\d]{6}|[a-f\d]{3}/i.exec(hex.toString(16));
        if (!matches) {
          return [0, 0, 0];
        }
        let [colorString] = matches;
        if (colorString.length === 3) {
          colorString = [...colorString].map((character) => character + character).join("");
        }
        const integer = Number.parseInt(colorString, 16);
        return [
          /* eslint-disable no-bitwise */
          integer >> 16 & 255,
          integer >> 8 & 255,
          integer & 255
          /* eslint-enable no-bitwise */
        ];
      },
      enumerable: false
    },
    hexToAnsi256: {
      value: (hex) => styles.rgbToAnsi256(...styles.hexToRgb(hex)),
      enumerable: false
    },
    ansi256ToAnsi: {
      value(code) {
        if (code < 8) {
          return 30 + code;
        }
        if (code < 16) {
          return 90 + (code - 8);
        }
        let red;
        let green;
        let blue;
        if (code >= 232) {
          red = ((code - 232) * 10 + 8) / 255;
          green = red;
          blue = red;
        } else {
          code -= 16;
          const remainder = code % 36;
          red = Math.floor(code / 36) / 5;
          green = Math.floor(remainder / 6) / 5;
          blue = remainder % 6 / 5;
        }
        const value = Math.max(red, green, blue) * 2;
        if (value === 0) {
          return 30;
        }
        let result = 30 + (Math.round(blue) << 2 | Math.round(green) << 1 | Math.round(red));
        if (value === 2) {
          result += 60;
        }
        return result;
      },
      enumerable: false
    },
    rgbToAnsi: {
      value: (red, green, blue) => styles.ansi256ToAnsi(styles.rgbToAnsi256(red, green, blue)),
      enumerable: false
    },
    hexToAnsi: {
      value: (hex) => styles.ansi256ToAnsi(styles.hexToAnsi256(hex)),
      enumerable: false
    }
  });
  return styles;
}
var ANSI_BACKGROUND_OFFSET, wrapAnsi16, wrapAnsi256, wrapAnsi16m, styles, modifierNames, foregroundColorNames, backgroundColorNames, colorNames, ansiStyles, ansi_styles_default;
var init_ansi_styles = __esm({
  "node_modules/chalk/source/vendor/ansi-styles/index.js"() {
    ANSI_BACKGROUND_OFFSET = 10;
    wrapAnsi16 = (offset = 0) => (code) => `\x1B[${code + offset}m`;
    wrapAnsi256 = (offset = 0) => (code) => `\x1B[${38 + offset};5;${code}m`;
    wrapAnsi16m = (offset = 0) => (red, green, blue) => `\x1B[${38 + offset};2;${red};${green};${blue}m`;
    styles = {
      modifier: {
        reset: [0, 0],
        // 21 isn't widely supported and 22 does the same thing
        bold: [1, 22],
        dim: [2, 22],
        italic: [3, 23],
        underline: [4, 24],
        overline: [53, 55],
        inverse: [7, 27],
        hidden: [8, 28],
        strikethrough: [9, 29]
      },
      color: {
        black: [30, 39],
        red: [31, 39],
        green: [32, 39],
        yellow: [33, 39],
        blue: [34, 39],
        magenta: [35, 39],
        cyan: [36, 39],
        white: [37, 39],
        // Bright color
        blackBright: [90, 39],
        gray: [90, 39],
        // Alias of `blackBright`
        grey: [90, 39],
        // Alias of `blackBright`
        redBright: [91, 39],
        greenBright: [92, 39],
        yellowBright: [93, 39],
        blueBright: [94, 39],
        magentaBright: [95, 39],
        cyanBright: [96, 39],
        whiteBright: [97, 39]
      },
      bgColor: {
        bgBlack: [40, 49],
        bgRed: [41, 49],
        bgGreen: [42, 49],
        bgYellow: [43, 49],
        bgBlue: [44, 49],
        bgMagenta: [45, 49],
        bgCyan: [46, 49],
        bgWhite: [47, 49],
        // Bright color
        bgBlackBright: [100, 49],
        bgGray: [100, 49],
        // Alias of `bgBlackBright`
        bgGrey: [100, 49],
        // Alias of `bgBlackBright`
        bgRedBright: [101, 49],
        bgGreenBright: [102, 49],
        bgYellowBright: [103, 49],
        bgBlueBright: [104, 49],
        bgMagentaBright: [105, 49],
        bgCyanBright: [106, 49],
        bgWhiteBright: [107, 49]
      }
    };
    modifierNames = Object.keys(styles.modifier);
    foregroundColorNames = Object.keys(styles.color);
    backgroundColorNames = Object.keys(styles.bgColor);
    colorNames = [...foregroundColorNames, ...backgroundColorNames];
    ansiStyles = assembleStyles();
    ansi_styles_default = ansiStyles;
  }
});

// node_modules/chalk/source/vendor/supports-color/index.js
import process2 from "node:process";
import os from "node:os";
import tty from "node:tty";
function hasFlag(flag, argv = globalThis.Deno ? globalThis.Deno.args : process2.argv) {
  const prefix = flag.startsWith("-") ? "" : flag.length === 1 ? "-" : "--";
  const position = argv.indexOf(prefix + flag);
  const terminatorPosition = argv.indexOf("--");
  return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
}
function envForceColor() {
  if ("FORCE_COLOR" in env) {
    if (env.FORCE_COLOR === "true") {
      return 1;
    }
    if (env.FORCE_COLOR === "false") {
      return 0;
    }
    return env.FORCE_COLOR.length === 0 ? 1 : Math.min(Number.parseInt(env.FORCE_COLOR, 10), 3);
  }
}
function translateLevel(level) {
  if (level === 0) {
    return false;
  }
  return {
    level,
    hasBasic: true,
    has256: level >= 2,
    has16m: level >= 3
  };
}
function _supportsColor(haveStream, { streamIsTTY, sniffFlags = true } = {}) {
  const noFlagForceColor = envForceColor();
  if (noFlagForceColor !== void 0) {
    flagForceColor = noFlagForceColor;
  }
  const forceColor = sniffFlags ? flagForceColor : noFlagForceColor;
  if (forceColor === 0) {
    return 0;
  }
  if (sniffFlags) {
    if (hasFlag("color=16m") || hasFlag("color=full") || hasFlag("color=truecolor")) {
      return 3;
    }
    if (hasFlag("color=256")) {
      return 2;
    }
  }
  if ("TF_BUILD" in env && "AGENT_NAME" in env) {
    return 1;
  }
  if (haveStream && !streamIsTTY && forceColor === void 0) {
    return 0;
  }
  const min = forceColor || 0;
  if (env.TERM === "dumb") {
    return min;
  }
  if (process2.platform === "win32") {
    const osRelease = os.release().split(".");
    if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586) {
      return Number(osRelease[2]) >= 14931 ? 3 : 2;
    }
    return 1;
  }
  if ("CI" in env) {
    if (["GITHUB_ACTIONS", "GITEA_ACTIONS", "CIRCLECI"].some((key) => key in env)) {
      return 3;
    }
    if (["TRAVIS", "APPVEYOR", "GITLAB_CI", "BUILDKITE", "DRONE"].some((sign) => sign in env) || env.CI_NAME === "codeship") {
      return 1;
    }
    return min;
  }
  if ("TEAMCITY_VERSION" in env) {
    return /^(9\.(0*[1-9]\d*)\.|\d{2,}\.)/.test(env.TEAMCITY_VERSION) ? 1 : 0;
  }
  if (env.COLORTERM === "truecolor") {
    return 3;
  }
  if (env.TERM === "xterm-kitty") {
    return 3;
  }
  if (env.TERM === "xterm-ghostty") {
    return 3;
  }
  if (env.TERM === "wezterm") {
    return 3;
  }
  if ("TERM_PROGRAM" in env) {
    const version = Number.parseInt((env.TERM_PROGRAM_VERSION || "").split(".")[0], 10);
    switch (env.TERM_PROGRAM) {
      case "iTerm.app": {
        return version >= 3 ? 3 : 2;
      }
      case "Apple_Terminal": {
        return 2;
      }
    }
  }
  if (/-256(color)?$/i.test(env.TERM)) {
    return 2;
  }
  if (/^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(env.TERM)) {
    return 1;
  }
  if ("COLORTERM" in env) {
    return 1;
  }
  return min;
}
function createSupportsColor(stream, options = {}) {
  const level = _supportsColor(stream, {
    streamIsTTY: stream && stream.isTTY,
    ...options
  });
  return translateLevel(level);
}
var env, flagForceColor, supportsColor, supports_color_default;
var init_supports_color = __esm({
  "node_modules/chalk/source/vendor/supports-color/index.js"() {
    ({ env } = process2);
    if (hasFlag("no-color") || hasFlag("no-colors") || hasFlag("color=false") || hasFlag("color=never")) {
      flagForceColor = 0;
    } else if (hasFlag("color") || hasFlag("colors") || hasFlag("color=true") || hasFlag("color=always")) {
      flagForceColor = 1;
    }
    supportsColor = {
      stdout: createSupportsColor({ isTTY: tty.isatty(1) }),
      stderr: createSupportsColor({ isTTY: tty.isatty(2) })
    };
    supports_color_default = supportsColor;
  }
});

// node_modules/chalk/source/utilities.js
function stringReplaceAll(string, substring, replacer) {
  let index = string.indexOf(substring);
  if (index === -1) {
    return string;
  }
  const substringLength = substring.length;
  let endIndex = 0;
  let returnValue = "";
  do {
    returnValue += string.slice(endIndex, index) + substring + replacer;
    endIndex = index + substringLength;
    index = string.indexOf(substring, endIndex);
  } while (index !== -1);
  returnValue += string.slice(endIndex);
  return returnValue;
}
function stringEncaseCRLFWithFirstIndex(string, prefix, postfix, index) {
  let endIndex = 0;
  let returnValue = "";
  do {
    const gotCR = string[index - 1] === "\r";
    returnValue += string.slice(endIndex, gotCR ? index - 1 : index) + prefix + (gotCR ? "\r\n" : "\n") + postfix;
    endIndex = index + 1;
    index = string.indexOf("\n", endIndex);
  } while (index !== -1);
  returnValue += string.slice(endIndex);
  return returnValue;
}
var init_utilities = __esm({
  "node_modules/chalk/source/utilities.js"() {
  }
});

// node_modules/chalk/source/index.js
function createChalk(options) {
  return chalkFactory(options);
}
var stdoutColor, stderrColor, GENERATOR, STYLER, IS_EMPTY, levelMapping, styles2, applyOptions, chalkFactory, getModelAnsi, usedModels, proto, createStyler, createBuilder, applyStyle, chalk, chalkStderr, source_default;
var init_source = __esm({
  "node_modules/chalk/source/index.js"() {
    init_ansi_styles();
    init_supports_color();
    init_utilities();
    ({ stdout: stdoutColor, stderr: stderrColor } = supports_color_default);
    GENERATOR = Symbol("GENERATOR");
    STYLER = Symbol("STYLER");
    IS_EMPTY = Symbol("IS_EMPTY");
    levelMapping = [
      "ansi",
      "ansi",
      "ansi256",
      "ansi16m"
    ];
    styles2 = /* @__PURE__ */ Object.create(null);
    applyOptions = (object, options = {}) => {
      if (options.level && !(Number.isInteger(options.level) && options.level >= 0 && options.level <= 3)) {
        throw new Error("The `level` option should be an integer from 0 to 3");
      }
      const colorLevel = stdoutColor ? stdoutColor.level : 0;
      object.level = options.level === void 0 ? colorLevel : options.level;
    };
    chalkFactory = (options) => {
      const chalk2 = (...strings) => strings.join(" ");
      applyOptions(chalk2, options);
      Object.setPrototypeOf(chalk2, createChalk.prototype);
      return chalk2;
    };
    Object.setPrototypeOf(createChalk.prototype, Function.prototype);
    for (const [styleName, style] of Object.entries(ansi_styles_default)) {
      styles2[styleName] = {
        get() {
          const builder = createBuilder(this, createStyler(style.open, style.close, this[STYLER]), this[IS_EMPTY]);
          Object.defineProperty(this, styleName, { value: builder });
          return builder;
        }
      };
    }
    styles2.visible = {
      get() {
        const builder = createBuilder(this, this[STYLER], true);
        Object.defineProperty(this, "visible", { value: builder });
        return builder;
      }
    };
    getModelAnsi = (model, level, type, ...arguments_) => {
      if (model === "rgb") {
        if (level === "ansi16m") {
          return ansi_styles_default[type].ansi16m(...arguments_);
        }
        if (level === "ansi256") {
          return ansi_styles_default[type].ansi256(ansi_styles_default.rgbToAnsi256(...arguments_));
        }
        return ansi_styles_default[type].ansi(ansi_styles_default.rgbToAnsi(...arguments_));
      }
      if (model === "hex") {
        return getModelAnsi("rgb", level, type, ...ansi_styles_default.hexToRgb(...arguments_));
      }
      return ansi_styles_default[type][model](...arguments_);
    };
    usedModels = ["rgb", "hex", "ansi256"];
    for (const model of usedModels) {
      styles2[model] = {
        get() {
          const { level } = this;
          return function(...arguments_) {
            const styler = createStyler(getModelAnsi(model, levelMapping[level], "color", ...arguments_), ansi_styles_default.color.close, this[STYLER]);
            return createBuilder(this, styler, this[IS_EMPTY]);
          };
        }
      };
      const bgModel = "bg" + model[0].toUpperCase() + model.slice(1);
      styles2[bgModel] = {
        get() {
          const { level } = this;
          return function(...arguments_) {
            const styler = createStyler(getModelAnsi(model, levelMapping[level], "bgColor", ...arguments_), ansi_styles_default.bgColor.close, this[STYLER]);
            return createBuilder(this, styler, this[IS_EMPTY]);
          };
        }
      };
    }
    proto = Object.defineProperties(() => {
    }, {
      ...styles2,
      level: {
        enumerable: true,
        get() {
          return this[GENERATOR].level;
        },
        set(level) {
          this[GENERATOR].level = level;
        }
      }
    });
    createStyler = (open, close, parent) => {
      let openAll;
      let closeAll;
      if (parent === void 0) {
        openAll = open;
        closeAll = close;
      } else {
        openAll = parent.openAll + open;
        closeAll = close + parent.closeAll;
      }
      return {
        open,
        close,
        openAll,
        closeAll,
        parent
      };
    };
    createBuilder = (self, _styler, _isEmpty) => {
      const builder = (...arguments_) => applyStyle(builder, arguments_.length === 1 ? "" + arguments_[0] : arguments_.join(" "));
      Object.setPrototypeOf(builder, proto);
      builder[GENERATOR] = self;
      builder[STYLER] = _styler;
      builder[IS_EMPTY] = _isEmpty;
      return builder;
    };
    applyStyle = (self, string) => {
      if (self.level <= 0 || !string) {
        return self[IS_EMPTY] ? "" : string;
      }
      let styler = self[STYLER];
      if (styler === void 0) {
        return string;
      }
      const { openAll, closeAll } = styler;
      if (string.includes("\x1B")) {
        while (styler !== void 0) {
          string = stringReplaceAll(string, styler.close, styler.open);
          styler = styler.parent;
        }
      }
      const lfIndex = string.indexOf("\n");
      if (lfIndex !== -1) {
        string = stringEncaseCRLFWithFirstIndex(string, closeAll, openAll, lfIndex);
      }
      return openAll + string + closeAll;
    };
    Object.defineProperties(createChalk.prototype, styles2);
    chalk = createChalk();
    chalkStderr = createChalk({ level: stderrColor ? stderrColor.level : 0 });
    source_default = chalk;
  }
});

// src/_shared/git-ops.ts
import { existsSync as existsSync10, mkdirSync as mkdirSync7, mkdtempSync, readdirSync, rmSync as rmSync2, writeFileSync as writeFileSync7 } from "node:fs";
import { homedir as homedir3, tmpdir } from "node:os";
import { join as join13, resolve } from "node:path";
import { spawn as spawn2 } from "node:child_process";
function expandHome(p2) {
  if (p2 === "~") return homedir3();
  if (p2.startsWith("~/")) return join13(homedir3(), p2.slice(2));
  return p2;
}
function pushWithProgress(cwd, branch) {
  return new Promise((resolve14) => {
    const errBuf = [];
    let bufLen = 0;
    const p2 = spawn2(
      "git",
      ["push", "--progress", "--set-upstream", "origin", branch],
      { cwd, stdio: ["ignore", "inherit", "pipe"] }
    );
    p2.stderr.on("data", (chunk) => {
      process.stderr.write(chunk);
      const s = chunk.toString();
      errBuf.push(s);
      bufLen += s.length;
      if (bufLen > 8192) {
        const drop = errBuf.shift();
        if (drop) bufLen -= drop.length;
      }
    });
    p2.on("error", () => resolve14({ ok: false, secretBlocked: false, stderrTail: errBuf.join("") }));
    p2.on("close", (code) => {
      const tail = errBuf.join("");
      resolve14({
        ok: code === 0,
        secretBlocked: code !== 0 && SECRET_BLOCK_RE.test(tail),
        stderrTail: tail.slice(-4096)
      });
    });
  });
}
async function fastForwardBranch(git, branch, onProgress) {
  let hasRemote = false;
  try {
    const remotes = await git.getRemotes(false);
    hasRemote = remotes.some((r2) => r2.name === "origin");
  } catch {
  }
  if (!hasRemote) return { pulled: false, reason: "no-remote" };
  onProgress?.(`git fetch origin...`);
  try {
    await git.fetch("origin", branch);
  } catch {
  }
  let hasUpstream = false;
  try {
    const refs = await git.branch(["-r"]);
    hasUpstream = refs.all.includes(`origin/${branch}`);
  } catch {
  }
  if (!hasUpstream) return { pulled: false, reason: "no-tracking" };
  onProgress?.(`git pull --rebase --autostash origin ${branch}...`);
  try {
    await git.raw(["pull", "--rebase", "--autostash", "origin", branch]);
    return { pulled: true };
  } catch (err) {
    try {
      await git.raw(["rebase", "--abort"]);
    } catch {
    }
    try {
      await git.raw(["stash", "pop"]);
    } catch {
    }
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Could not fast-forward / rebase '${branch}' onto origin/${branch}. Resolve manually in the repo, then re-run. Original error:
${msg}`
    );
  }
}
async function ensureLocalRepo(localPath) {
  const path = resolve(expandHome(localPath));
  let initialized = false;
  if (!existsSync10(join13(path, ".git"))) {
    mkdirSync7(path, { recursive: true });
    const g = simpleGit(path);
    await g.init();
    const hasIdentity = await g.raw(["config", "user.email"]).then((s) => s.trim().length > 0).catch(() => false);
    if (!hasIdentity) {
      await g.addConfig("user.email", "memarium@localhost");
      await g.addConfig("user.name", "memarium");
    }
    initialized = true;
  }
  return { git: simpleGit(path), initialized, path };
}
async function commitWhitelist(git, repoPath, message, candidatePaths, opts, onProgress) {
  const existing = candidatePaths.filter((p2) => existsSync10(join13(repoPath, p2)));
  if (existing.length === 0) return { committed: false, pushed: false, staged: 0, branch: opts.branch };
  onProgress?.(`git add (${existing.length} whitelist paths)...`);
  await git.add(existing);
  const status = await git.status();
  const underWhitelist = (f) => existing.some((w) => {
    const ww = w.replace(/\/+$/, "");
    return f === ww || f.startsWith(ww + "/");
  });
  const stagedWhitelist = status.staged.filter(underWhitelist);
  if (stagedWhitelist.length === 0) return { committed: false, pushed: false, staged: 0, branch: opts.branch };
  onProgress?.(`git commit (${stagedWhitelist.length} whitelist paths)...`);
  await git.commit(message, existing);
  const staged = stagedWhitelist.length;
  if (!opts.push) return { committed: true, pushed: false, staged, branch: opts.branch };
  try {
    await fastForwardBranch(git, opts.branch, onProgress);
  } catch (e) {
    onProgress?.(`push skipped (could not sync): ${e.message}`);
    return { committed: true, pushed: false, staged, branch: opts.branch };
  }
  const cwd = await git.revparse(["--show-toplevel"]).then((s) => s.trim());
  const r2 = await pushWithProgress(cwd, opts.branch);
  return { committed: true, pushed: r2.ok, staged, branch: opts.branch };
}
var SECRET_BLOCK_RE;
var init_git_ops = __esm({
  "src/_shared/git-ops.ts"() {
    "use strict";
    init_esm();
    SECRET_BLOCK_RE = /GH013|push protection|secret-scanning/i;
  }
});

// src/commands/finalize.ts
var finalize_exports = {};
__export(finalize_exports, {
  finalizeCmd: () => finalizeCmd
});
async function finalizeCmd(opts = {}) {
  const cfg = readPluginConfig();
  try {
    const { git, initialized, path: repoPath } = await ensureLocalRepo(cfg.repoPath);
    let branch = cfg.deviceBranch || "main";
    try {
      const b2 = (await git.raw(["symbolic-ref", "--short", "HEAD"])).trim();
      if (b2) branch = b2;
    } catch {
    }
    let remote = !!cfg.repoUrl;
    if (remote) {
      try {
        const remotes = await git.getRemotes(false);
        remote = remotes.some((r3) => r3.name === "origin");
      } catch {
        remote = false;
      }
    }
    const r2 = await commitWhitelist(
      git,
      repoPath,
      "memarium: finalize digest (raw_sessions + memory)",
      WHITELIST,
      { push: remote && !opts.noPush, branch },
      (s) => console.error(source_default.gray(`  ${s}`))
    );
    return { initialized, committed: r2.committed, pushed: r2.pushed, staged: r2.staged, branch: r2.branch, remote };
  } catch (e) {
    console.error(source_default.red(`finalize: ${e instanceof Error ? e.message : String(e)}`));
    return { initialized: false, committed: false, pushed: false, staged: 0, branch: "", remote: false };
  }
}
var WHITELIST;
var init_finalize = __esm({
  "src/commands/finalize.ts"() {
    "use strict";
    init_source();
    init_plugin_config();
    init_git_ops();
    WHITELIST = [
      "raw_sessions",
      "memory",
      ".memarium/index.json",
      ".memarium/index.memory.json",
      ".memarium/index.entity.json",
      ".memarium/index.qa.json"
    ];
  }
});

// src/memory/gate.ts
function isGated(e) {
  if (!e || typeof e !== "object") return false;
  return e.type === "core" || e.type === "procedural" || e.status === "pinned";
}
function supersedesId(entry) {
  return typeof entry.supersedes === "string" && entry.supersedes.length > 0 ? entry.supersedes : null;
}
function isTrustElevation(entry, live) {
  if ((entry.trust ?? "unknown") !== "trusted") return false;
  const prev = live[entry.id];
  if (!prev) return false;
  return (prev.trust ?? "unknown") !== "trusted";
}
function isGatedChange(entry, live) {
  if (isGated(entry)) return true;
  if (isGated(live[entry.id])) return true;
  const sup = supersedesId(entry);
  if (sup && isGated(live[sup])) return true;
  if (isTrustElevation(entry, live)) return true;
  return false;
}
function targetKey(entry) {
  return supersedesId(entry) ?? entry.id;
}
function deriveAction(entry, live) {
  const sup = supersedesId(entry);
  if (sup && live[sup]) return "replace";
  if (live[entry.id]) return "update";
  return "create";
}
function isSafePathSegment(seg) {
  return seg.length > 0 && seg !== "." && !seg.includes("/") && !seg.includes("\\") && !seg.includes("..") && !seg.includes("\0");
}
function safeSegment(seg, label) {
  if (!isSafePathSegment(seg)) {
    throw new Error(`memory path: unsafe ${label} segment ${JSON.stringify(seg)}`);
  }
  return seg;
}
function isSafeMemoryId(id) {
  if (typeof id !== "string") return false;
  if (id.length === 0 || id.length > MAX_MEMORY_ID_LENGTH) return false;
  if (!SAFE_MEMORY_ID_RE.test(id)) return false;
  return id.split("/").every(isSafePathSegment);
}
function hasControlChars(s) {
  return CONTROL_CHAR_RE.test(s);
}
function neutralizeControlChars(s) {
  return s.replace(CONTROL_CHAR_RE_GLOBAL, " ");
}
function isWritableMemoryId(id) {
  if (typeof id !== "string") return false;
  if (id.length === 0 || id.length > MAX_MEMORY_ID_LENGTH) return false;
  if (hasControlChars(id)) return false;
  return id.split("/").every(isSafePathSegment);
}
function canonicalMemoryPath(entry) {
  if (!MEMORY_TYPES.has(entry.type)) {
    throw new Error(`memory path: invalid type ${JSON.stringify(entry.type)} (not a MemoryType)`);
  }
  const scopeDir = safeSegment(entry.project ?? "_global", "project");
  const slug = safeSegment(entry.id.split("/").pop() ?? entry.id, "slug");
  return `memory/${entry.type}/${scopeDir}/${slug}.md`;
}
function isUnsetIdentValue(v) {
  if (typeof v !== "string") return true;
  const t2 = v.trim();
  return t2 === "" || t2 === "undefined" || t2 === "null";
}
function isUnrepresentableProject(v) {
  return typeof v === "string" && isUnsetIdentValue(v);
}
function deriveMemoryIdentity(entry) {
  const raw = entry.project;
  if (typeof raw === "string" && !isUnsetIdentValue(raw)) {
    const p2 = raw.trim();
    if (p2 === "_global") return { scope: "global", project: raw };
    return { scope: `project:${p2}`, project: raw };
  }
  const segments = typeof entry.id === "string" ? entry.id.split("/") : [];
  if (segments.length >= 3) {
    const middle = segments[segments.length - 2].trim();
    if (middle !== "_global" && !isUnsetIdentValue(middle)) {
      return { scope: `project:${middle}`, project: middle };
    }
  }
  return { scope: "global", project: null };
}
var MEMORY_TYPES, SAFE_MEMORY_ID_RE, MAX_MEMORY_ID_LENGTH, CONTROL_CHAR_RE, CONTROL_CHAR_RE_GLOBAL;
var init_gate = __esm({
  "src/memory/gate.ts"() {
    "use strict";
    MEMORY_TYPES = /* @__PURE__ */ new Set([
      "core",
      "semantic",
      "episodic",
      "procedural"
    ]);
    SAFE_MEMORY_ID_RE = /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/;
    MAX_MEMORY_ID_LENGTH = 256;
    CONTROL_CHAR_RE = /[\u0000-\u001F\u007F-\u009F]/;
    CONTROL_CHAR_RE_GLOBAL = new RegExp(CONTROL_CHAR_RE.source, "g");
  }
});

// src/memory/render.ts
function arr(xs) {
  const a = xs ?? [];
  return a.length === 0 ? "[]" : `[${a.join(", ")}]`;
}
function nullable(v) {
  return v == null ? "null" : String(v);
}
function req(v, fallback) {
  if (v == null || v === "") return fallback;
  if (typeof v === "number" && !Number.isFinite(v)) return fallback;
  return String(v);
}
function identLine(key, value, opts) {
  if (hasControlChars(value)) {
    throw new Error(
      `memory render: refusing to write ${key} containing a control character \u2014 it would forge extra frontmatter lines (${JSON.stringify(value)})`
    );
  }
  if (opts?.required && isUnsetIdentValue(value)) {
    throw new Error(
      `memory render: refusing to write required field ${key} as ${JSON.stringify(value)} \u2014 it is unset, and frontmatter would persist it as a real value (same class as #54); normalize the entry (normalizeMemoryEntryForWrite) before rendering`
    );
  }
  return `${key}: ${value}`;
}
function valueLine(key, value) {
  return `${key}: ${neutralizeControlChars(value)}`;
}
function normalizeMemoryEntryForWrite(entry) {
  const e = entry;
  for (const k2 of MEMORY_IDENT_FIELDS) {
    const v = e[k2];
    if (typeof v === "string" && hasControlChars(v)) {
      throw new Error(
        `memory write: refusing to persist ${k2} containing a control character \u2014 it would forge extra frontmatter lines (${JSON.stringify(v)})`
      );
    }
  }
  for (const k2 of MEMORY_VALUE_FIELDS) {
    const v = e[k2];
    if (typeof v === "string") e[k2] = neutralizeControlChars(v);
  }
  for (const k2 of MEMORY_ARRAY_FIELDS) {
    const v = e[k2];
    if (Array.isArray(v)) e[k2] = v.map((x2) => typeof x2 === "string" ? neutralizeControlChars(x2) : x2);
  }
  if (!Array.isArray(e.evidence) || e.evidence.length === 0) delete e.evidence;
  if (isUnrepresentableProject(e.project)) {
    throw new Error(
      `memory write: refusing to persist project ${JSON.stringify(e.project)} \u2014 frontmatter emits it unquoted and reads it back as null, so the record's scope and project would permanently disagree (same class as #54); give the entry a real project slug or project: null`
    );
  }
  if (isUnsetIdentValue(e.scope)) {
    const derived = deriveMemoryIdentity(entry);
    e.scope = derived.scope;
    if (isUnsetIdentValue(e.project) && derived.project !== null) e.project = derived.project;
  }
  return entry;
}
function renderMemoryMarkdown(entry, body) {
  const fm = [
    "---",
    identLine("id", String(entry.id), { required: true }),
    identLine("type", String(entry.type), { required: true }),
    identLine("scope", String(entry.scope), { required: true }),
    identLine("project", nullable(entry.project)),
    valueLine("title", String(entry.title ?? "")),
    valueLine("summary", String(entry.summary ?? "")),
    identLine("status", req(entry.status, "active"), { required: true }),
    valueLine("confidence", req(entry.confidence, "0.5")),
    valueLine("importance", req(entry.importance, "0")),
    valueLine("createdAt", req(entry.createdAt, "")),
    valueLine("updatedAt", req(entry.updatedAt, "")),
    valueLine("validFrom", nullable(entry.validFrom)),
    valueLine("validTo", nullable(entry.validTo)),
    valueLine("supersedes", nullable(entry.supersedes)),
    valueLine("originDevice", nullable(entry.originDevice)),
    valueLine("archivedAt", nullable(entry.archivedAt)),
    valueLine("archivedReason", nullable(entry.archivedReason)),
    valueLine("sourceSessions", arr(entry.sourceSessions)),
    valueLine("sourceCommits", arr(entry.sourceCommits)),
    valueLine("sourceFiles", arr(entry.sourceFiles)),
    valueLine("entities", arr(entry.entities)),
    // Optional: emitted only when non-empty, so pre-feature entries render unchanged.
    ...Array.isArray(entry.evidence) && entry.evidence.length > 0 ? [valueLine("evidence", arr(entry.evidence))] : [],
    valueLine("trust", entry.trust ?? "unknown"),
    "---"
  ].join("\n");
  const trimmedBody = body.replace(/^\n+/, "").replace(/\n+$/, "");
  const heading = neutralizeControlChars(String(entry.title ?? ""));
  return `${fm}

# ${heading}

${trimmedBody}
`;
}
var MEMORY_IDENT_FIELDS, MEMORY_VALUE_FIELDS, MEMORY_ARRAY_FIELDS;
var init_render = __esm({
  "src/memory/render.ts"() {
    "use strict";
    init_gate();
    MEMORY_IDENT_FIELDS = ["id", "type", "scope", "status", "project"];
    MEMORY_VALUE_FIELDS = [
      "title",
      "summary",
      "createdAt",
      "updatedAt",
      "validFrom",
      "validTo",
      "supersedes",
      "originDevice",
      "archivedAt",
      "archivedReason",
      "trust"
    ];
    MEMORY_ARRAY_FIELDS = ["sourceSessions", "sourceCommits", "sourceFiles", "entities", "evidence"];
  }
});

// src/memory/leak-scan.ts
function scanLeaks(text2) {
  const hits = [];
  for (const p2 of PATTERNS) {
    const m = p2.re.exec(text2);
    if (m) {
      const sample = p2.kind === "secret" ? "[redacted]" : m[0].slice(0, 60);
      hits.push({ kind: p2.kind, severity: p2.severity, sample });
    }
  }
  return hits;
}
function assertNoBlockingLeak(items, cmd) {
  for (const { entry, body } of items) {
    const files = Array.isArray(entry.sourceFiles) ? entry.sourceFiles.join("\n") : "";
    const ents = Array.isArray(entry.entities) ? entry.entities.join("\n") : "";
    const hit = scanLeaks(`${entry.title}
${entry.summary}
${body}
${files}
${ents}`).find((h2) => h2.severity === "high");
    if (hit) {
      throw new Error(
        `${cmd}: refusing to write "${entry.id}" \u2014 it contains a ${hit.kind} leak (${JSON.stringify(hit.sample)}). Scanned fields: title, summary, body, sourceFiles, entities. Use a repo-relative path instead of an absolute home path in ALL of them, and never memorize a secret/token.`
      );
    }
  }
}
var PATTERNS;
var init_leak_scan = __esm({
  "src/memory/leak-scan.ts"() {
    "use strict";
    PATTERNS = [
      // A machine-specific absolute home path (a memory should use a repo-relative
      // path). The leading `(?<!\w)` anchors it to an absolute path: a repo-relative
      // `src/home/user/…` or an HTTP URL path `…example.com/Users/…` — where the slash
      // is preceded by a word char (the host/dir name) — is deliberately NOT matched.
      // A `file:///Users/…` URI IS caught (the slash-before-slash still leaks a real
      // home path). The username segment ends at a slash/whitespace/quote OR
      // end-of-string, so a terminal path like `/Users/alice` (no trailing slash) is
      // still caught. Case-insensitive: Windows and macOS filesystems are
      // case-insensitive, so `C:\users\…` / `/users/…` must not slip past.
      { kind: "home-path", severity: "high", re: /(?<!\w)(?:\/(?:Users|home)\/[^/\s'")]+|[A-Za-z]:\\Users\\)/i },
      // Secret-shaped tokens: OpenAI sk-/sk-proj-, GitHub PAT, Slack xox*, AWS AKIA, a
      // JWT, a PEM key. The `\b` before the group anchors the prefix (so hyphenated
      // prose like "ask-me-…" can't trip the sk- branch); bodies allow -/_ to cover
      // the newer sk-proj-… and structured Slack tokens without losing the min length.
      { kind: "secret", severity: "high", re: /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[a-z]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16})\b|eyJ[A-Za-z0-9_=-]{5,}\.[A-Za-z0-9_=-]{5,}\.[A-Za-z0-9_=-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
      // Bare 40-hex git commit SHA (one-off identifier; ages out). Case-insensitive:
      // conventionally lowercase, but an uppercase/mixed paste is still a bare SHA.
      { kind: "commit-sha", severity: "warn", re: /\b[0-9a-f]{40}\b/i },
      { kind: "email", severity: "warn", re: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i },
      { kind: "guid", severity: "warn", re: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i }
    ];
  }
});

// src/qa/path-guard.ts
import { lstatSync } from "node:fs";
import { join as join14, relative, sep } from "node:path";
function assertNoSymlinkedComponent(repoPath, targetAbs, label) {
  const rel = relative(repoPath, targetAbs);
  if (rel === "" || rel === ".." || rel.startsWith(".." + sep)) return;
  let cur = repoPath;
  for (const seg of rel.split(sep)) {
    if (!seg) continue;
    cur = join14(cur, seg);
    let st;
    try {
      st = lstatSync(cur);
    } catch (e) {
      if (e.code === "ENOENT") return;
      throw e;
    }
    if (st.isSymbolicLink()) {
      throw new Error(`${label}: refusing to operate through a symlinked path component (symlink guard): ${seg}`);
    }
  }
}
var init_path_guard = __esm({
  "src/qa/path-guard.ts"() {
    "use strict";
  }
});

// src/memory/apply.ts
import { existsSync as existsSync11, mkdirSync as mkdirSync8, readFileSync as readFileSync9, rmSync as rmSync3, writeFileSync as writeFileSync8 } from "node:fs";
import { dirname as dirname5, join as join15, resolve as resolve2, sep as sep2 } from "node:path";
function normalizeRel(p2) {
  return p2.split("\\").join("/");
}
function readMemoryBody(abs, expect) {
  let md;
  try {
    md = readFileSync9(abs, "utf8").replace(/\r\n/g, "\n");
  } catch (err) {
    throw new Error(
      `memory rewrite: cannot recover body from ${abs} \u2014 .md missing or unreadable (${err.message}); aborting so a metadata-only rewrite never destroys the entry body`
    );
  }
  const fmMatch = md.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!fmMatch) {
    throw new Error(
      `memory rewrite: cannot recover body from ${abs} \u2014 no valid frontmatter block; aborting so a metadata-only rewrite never clobbers the entry body`
    );
  }
  const fm = fmMatch[1];
  const persistedId = (fm.match(/^id:[ \t]*(.*)$/m)?.[1] ?? "").trim();
  if (persistedId !== expect.id) {
    throw new Error(
      `memory rewrite: identity mismatch at ${abs} \u2014 persisted id ${JSON.stringify(persistedId)} != entry id ${JSON.stringify(expect.id)} (a different entry's .md sits at this canonical path); aborting so the rewrite never clobbers another entry's record`
    );
  }
  const persistedType = fm.match(/^type:[ \t]*(.*)$/m)?.[1]?.trim();
  if (persistedType !== void 0 && persistedType !== "" && persistedType !== expect.type) {
    throw new Error(
      `memory rewrite: identity mismatch at ${abs} \u2014 persisted type ${JSON.stringify(persistedType)} != entry type ${JSON.stringify(expect.type)}; aborting so the rewrite never clobbers another entry's record`
    );
  }
  const afterFm = md.replace(/^---\n[\s\S]*?\n---\n?/, "");
  if (!/^\n*# [^\n]*/.test(afterFm)) {
    throw new Error(
      `memory rewrite: cannot recover body from ${abs} \u2014 no "# heading" after frontmatter; aborting so a metadata-only rewrite never clobbers the entry body`
    );
  }
  return afterFm.replace(/^\n*# [^\n]*\n*/, "").replace(/\n+$/, "");
}
function isMemoryStatus(v) {
  return typeof v === "string" && REWRITABLE_STATUSES.has(v);
}
function missingRewriteField(entry) {
  const e = entry;
  const filled = (v) => typeof v === "string" && v.length > 0;
  if (!filled(e.id)) return "id";
  if (!filled(e.type) || !REWRITABLE_TYPES.has(e.type)) return "type";
  if (!filled(e.scope)) return "scope";
  if (hasControlChars(e.scope)) return "unsafe scope";
  if (!(e.project === null || typeof e.project === "string")) return "project";
  if (typeof e.project === "string" && hasControlChars(e.project)) return "unsafe project";
  if (isUnrepresentableProject(e.project)) return "unsafe project";
  if (!filled(e.title)) return "title";
  if (e.summary === void 0 || e.summary === null) return "summary";
  if (typeof e.summary !== "string") return "unsafe summary";
  if (e.status === void 0 || e.status === null) return "status";
  if (!isMemoryStatus(e.status)) return "unsafe status";
  if (e.confidence === void 0 || e.confidence === null) return "confidence";
  if (typeof e.confidence !== "number" || !Number.isFinite(e.confidence)) return "unsafe confidence";
  if (typeof e.createdAt !== "string") return "createdAt";
  if (typeof e.updatedAt !== "string") return "updatedAt";
  if (e.trust !== void 0 && e.trust !== null && !(typeof e.trust === "string" && REWRITABLE_TRUSTS.has(e.trust))) return "unsafe trust";
  for (const field of REWRITE_NULLABLE_STRING_FIELDS) {
    const v = e[field];
    if (v === void 0 || v === null) continue;
    if (typeof v !== "string") return `unsafe ${field}`;
  }
  if (e.importance === void 0 || e.importance === null) return "importance";
  if (typeof e.importance !== "number" || !Number.isFinite(e.importance)) return "unsafe importance";
  for (const field of REWRITE_COLLECTION_FIELDS) {
    const v = e[field];
    if (v === void 0 || v === null) continue;
    if (!Array.isArray(v)) return field;
    if (v.some((x2) => typeof x2 !== "string")) return `unsafe ${field}`;
  }
  if (!isSafePathSegment(e.project ?? "_global")) return "unsafe project segment";
  if (!isWritableMemoryId(e.id)) return "unsafe id";
  let canonical2;
  try {
    canonical2 = canonicalMemoryPath(entry);
  } catch {
    return "unsafe canonical path";
  }
  const segs = canonical2.split("/");
  if (segs.length < 2 || segs[0] !== "memory" || segs.some((s) => s === "" || s === "." || s === "..")) {
    return "unsafe canonical path";
  }
  return null;
}
function describeRewriteDefect(defect) {
  return defect.startsWith("unsafe ") ? defect : `missing ${defect}`;
}
function assertWritableMemoryTarget(repoPath, entry) {
  const memRoot = resolve2(join15(repoPath, "memory"));
  const canonical2 = canonicalMemoryPath(entry);
  const abs = resolve2(join15(repoPath, canonical2));
  if (abs !== memRoot && !abs.startsWith(memRoot + sep2)) {
    throw new Error(`memory write: refusing to write outside memory/: ${canonical2}`);
  }
  assertNoSymlinkedComponent(repoPath, abs, "memory write");
  return canonical2;
}
function writeMemoryEntryFile(repoPath, entry) {
  normalizeMemoryEntryForWrite(entry);
  const canonical2 = assertWritableMemoryTarget(repoPath, entry);
  const abs = resolve2(join15(repoPath, canonical2));
  const body = readMemoryBody(abs, { id: entry.id, type: entry.type });
  entry.path = canonical2;
  mkdirSync8(dirname5(abs), { recursive: true });
  writeFileSync8(abs, renderMemoryMarkdown(entry, body));
}
function assertMemoryBodyRecoverable(repoPath, entry) {
  const canonical2 = assertWritableMemoryTarget(repoPath, entry);
  readMemoryBody(resolve2(join15(repoPath, canonical2)), { id: entry.id, type: entry.type });
}
function snapshotMemoryEntryFile(repoPath, entry) {
  const canonical2 = assertWritableMemoryTarget(repoPath, entry);
  const abs = resolve2(join15(repoPath, canonical2));
  return { abs, canonical: canonical2, bytes: existsSync11(abs) ? readFileSync9(abs) : null };
}
function restoreMemoryEntryFiles(snaps) {
  const failed = [];
  for (const s of snaps) {
    try {
      if (s.bytes === null) {
        if (existsSync11(s.abs)) rmSync3(s.abs);
      } else {
        mkdirSync8(dirname5(s.abs), { recursive: true });
        writeFileSync8(s.abs, s.bytes);
      }
    } catch {
      failed.push(s.canonical);
    }
  }
  return failed;
}
function rollbackMemoryWrites(context, snaps, cause) {
  const failed = restoreMemoryEntryFiles(snaps);
  const restored = snaps.length - failed.length;
  const partial = failed.length ? ` \u2014 PARTIAL ROLLBACK: ${failed.length} file(s) could NOT be restored and now disagree with the index: ${failed.join(", ")}` : "";
  const original = cause instanceof Error ? cause.message : String(cause);
  throw new Error(
    `${context} \u2014 rolled back ${restored} .md rewrite(s)${partial}: ${original}`,
    { cause }
  );
}
function setFrontmatterField(md, key, value) {
  const m = md.match(/^(---\r?\n)([\s\S]*?)(\r?\n---)/);
  if (!m) return md;
  const [whole, open, fm, close] = m;
  const line3 = new RegExp(`^${key}: .*$`, "m");
  const patched = line3.test(fm) ? fm.replace(line3, `${key}: ${value}`) : `${fm}
${key}: ${value}`;
  return `${open}${patched}${close}${md.slice(whole.length)}`;
}
function assertNoMergedLeak(live, items, label, overlay = {}) {
  const files = (e) => e && Array.isArray(e.sourceFiles) ? e.sourceFiles : [];
  assertNoBlockingLeak(
    items.map(({ entry, body }) => {
      const ownFiles = Array.isArray(entry.sourceFiles) ? entry.sourceFiles : [];
      return {
        entry: {
          id: entry.id,
          title: entry.title,
          summary: entry.summary,
          entities: entry.entities,
          sourceFiles: [...ownFiles, ...files(live[entry.id]), ...files(overlay[entry.id])]
        },
        body
      };
    }),
    label
  );
}
function applyMemoryItems(repoPath, items, opts = {}) {
  const idx = loadMemoryIndex(repoPath);
  const overlay = opts.overlay ?? {};
  assertNoMergedLeak(idx.entries, items, "memory-apply", overlay);
  const memRoot = resolve2(join15(repoPath, "memory"));
  const willExist = { ...idx.entries };
  const planned = [];
  for (const { entry, body } of items) {
    normalizeMemoryEntryForWrite(entry);
    const canonical2 = canonicalMemoryPath(entry);
    if (entry.path && normalizeRel(entry.path) !== canonical2) {
      throw new Error(
        `memory apply: entry.path "${entry.path}" does not match canonical path for ${entry.id} ("${canonical2}")`
      );
    }
    const abs = resolve2(join15(repoPath, canonical2));
    if (abs !== memRoot && !abs.startsWith(memRoot + sep2)) {
      throw new Error(`memory apply: refusing to write outside memory/: ${canonical2}`);
    }
    assertNoSymlinkedComponent(repoPath, abs, "memory apply");
    let supersede = null;
    const sup = supersedesId(entry);
    if (sup && willExist[sup]) {
      const target = willExist[sup];
      const tabs = resolve2(join15(repoPath, canonicalMemoryPath(target)));
      let mdPath = null;
      if (tabs === memRoot || tabs.startsWith(memRoot + sep2)) {
        assertNoSymlinkedComponent(repoPath, tabs, "memory apply");
        mdPath = tabs;
      }
      supersede = { targetId: sup, mdPath, target };
    }
    planned.push({ entry, body, canonical: canonical2, abs, supersede });
    willExist[entry.id] = entry;
  }
  const snapshots = [];
  const snapped = /* @__PURE__ */ new Set();
  const capture = (e) => {
    const s = snapshotMemoryEntryFile(repoPath, e);
    if (snapped.has(s.abs)) return;
    snapped.add(s.abs);
    snapshots.push(s);
  };
  for (const p2 of planned) {
    capture(p2.entry);
    if (p2.supersede && p2.supersede.mdPath) capture(p2.supersede.target);
  }
  let written = 0, superseded = 0;
  const paths = [];
  try {
    for (const { entry, body, canonical: canonical2, abs, supersede } of planned) {
      entry.path = canonical2;
      if (typeof entry.accessCount !== "number" || !isFinite(entry.accessCount)) entry.accessCount = 0;
      if (entry.lastAccess === void 0) entry.lastAccess = null;
      const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);
      const fallbackDate = isDate(entry.validFrom) ? entry.validFrom.slice(0, 10) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      if (!isDate(entry.createdAt)) entry.createdAt = fallbackDate;
      if (!isDate(entry.updatedAt)) entry.updatedAt = fallbackDate;
      if (entry.trust !== "trusted" && entry.trust !== "untrusted") entry.trust = "unknown";
      const prior = idx.entries[entry.id];
      if (prior && prior.status === "archived") {
        entry.status = "archived";
        entry.archivedAt = prior.archivedAt ?? null;
        entry.archivedReason = prior.archivedReason ?? null;
        const priorUpdated = typeof prior.updatedAt === "string" ? prior.updatedAt : null;
        const priorDay = calendarDate(priorUpdated);
        const authoredDay = calendarDate(entry.updatedAt);
        if (priorUpdated !== null && priorDay !== null && (authoredDay === null || authoredDay < priorDay)) {
          entry.updatedAt = priorUpdated;
        }
      } else {
        if (entry.status !== "active" && entry.status !== "superseded" && entry.status !== "pinned") {
          entry.status = "active";
        }
        entry.archivedAt = null;
        entry.archivedReason = null;
      }
      if (entry.supersedes === void 0) entry.supersedes = null;
      if (entry.validFrom === void 0) entry.validFrom = null;
      if (entry.validTo === void 0) entry.validTo = null;
      if (entry.originDevice === void 0) entry.originDevice = null;
      if (entry.project === void 0) entry.project = null;
      if (typeof entry.confidence !== "number" || !isFinite(entry.confidence)) entry.confidence = 0.5;
      if (typeof entry.importance !== "number" || !isFinite(entry.importance)) entry.importance = 0;
      if (typeof entry.summary !== "string") entry.summary = "";
      if (!Array.isArray(entry.sourceSessions)) entry.sourceSessions = [];
      if (!Array.isArray(entry.sourceCommits)) entry.sourceCommits = [];
      if (!Array.isArray(entry.sourceFiles)) entry.sourceFiles = [];
      if (!Array.isArray(entry.entities)) entry.entities = [];
      if (prior) {
        const uni = (next, prev) => Array.from(/* @__PURE__ */ new Set([...Array.isArray(prev) ? prev : [], ...next]));
        entry.sourceSessions = uni(entry.sourceSessions, prior.sourceSessions);
        entry.sourceFiles = uni(entry.sourceFiles, prior.sourceFiles);
        entry.sourceCommits = uni(entry.sourceCommits, prior.sourceCommits);
        entry.evidence = uni(Array.isArray(entry.evidence) ? entry.evidence : [], prior.evidence);
      }
      const remote = overlay[entry.id];
      if (remote) {
        const uni = (next, prev) => Array.from(/* @__PURE__ */ new Set([...Array.isArray(prev) ? prev : [], ...next]));
        entry.sourceSessions = uni(entry.sourceSessions, remote.sourceSessions);
        entry.sourceFiles = uni(entry.sourceFiles, remote.sourceFiles);
        entry.sourceCommits = uni(entry.sourceCommits, remote.sourceCommits);
        entry.evidence = uni(Array.isArray(entry.evidence) ? entry.evidence : [], remote.evidence);
        const remoteDay = calendarDate(remote.updatedAt);
        const ownDay = calendarDate(entry.updatedAt);
        if (remoteDay !== null && (ownDay === null || ownDay < remoteDay)) entry.updatedAt = String(remote.updatedAt);
      }
      if (supersede) {
        const target = idx.entries[supersede.targetId];
        const patchMd = (fields) => {
          if (!supersede.mdPath || !existsSync11(supersede.mdPath)) return;
          let md = readFileSync9(supersede.mdPath, "utf8");
          for (const [k2, v] of fields) md = setFrontmatterField(md, k2, v);
          writeFileSync8(supersede.mdPath, md);
        };
        if (target && target.status === "archived") {
          if (target.archivedReason !== "superseded-cleanup") {
            const at = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
            target.archivedReason = "superseded-cleanup";
            target.archivedAt = at;
            target.updatedAt = at;
            patchMd([
              ["archivedReason", "superseded-cleanup"],
              ["archivedAt", at],
              ["updatedAt", at]
            ]);
          }
        } else if (target) {
          target.status = "superseded";
          superseded++;
          patchMd([["status", "superseded"]]);
        }
      }
      mkdirSync8(dirname5(abs), { recursive: true });
      normalizeMemoryEntryForWrite(entry);
      writeFileSync8(abs, renderMemoryMarkdown(entry, body));
      upsertMemory(idx, entry);
      written++;
      paths.push(canonical2);
    }
  } catch (err) {
    rollbackMemoryWrites("applyMemoryItems: a .md write failed mid-batch", snapshots, err);
  }
  try {
    saveMemoryIndex(repoPath, idx);
  } catch (err) {
    rollbackMemoryWrites("applyMemoryItems: index save failed", snapshots, err);
  }
  return { written, superseded, paths };
}
var REWRITABLE_TYPES, MEMORY_STATUSES, REWRITABLE_STATUSES, MEMORY_TRUSTS, REWRITABLE_TRUSTS, REWRITE_COLLECTION_FIELDS, REWRITE_NULLABLE_STRING_FIELDS, isRewritableEntry;
var init_apply = __esm({
  "src/memory/apply.ts"() {
    "use strict";
    init_index_store2();
    init_render();
    init_gate();
    init_dates();
    init_leak_scan();
    init_path_guard();
    REWRITABLE_TYPES = /* @__PURE__ */ new Set(["core", "semantic", "episodic", "procedural"]);
    MEMORY_STATUSES = {
      active: true,
      superseded: true,
      pinned: true,
      archived: true
    };
    REWRITABLE_STATUSES = new Set(Object.keys(MEMORY_STATUSES));
    MEMORY_TRUSTS = {
      trusted: true,
      untrusted: true,
      unknown: true
    };
    REWRITABLE_TRUSTS = new Set(Object.keys(MEMORY_TRUSTS));
    REWRITE_COLLECTION_FIELDS = ["sourceSessions", "sourceCommits", "sourceFiles", "entities"];
    REWRITE_NULLABLE_STRING_FIELDS = [
      "validFrom",
      "validTo",
      "supersedes",
      "originDevice",
      "archivedAt",
      "archivedReason"
    ];
    isRewritableEntry = (entry) => missingRewriteField(entry) === null;
  }
});

// src/memory/known-sessions.ts
function loadKnownSessions(repoPath) {
  try {
    const spool = loadIndex(repoPath);
    const pairs = Object.entries(spool.entries);
    const wellFormed = pairs.length > 0 && pairs.every(([key, ent]) => {
      const e2 = ent;
      return typeof e2.sessionId === "string" && e2.sessionId.length > 0 && typeof e2.tool === "string" && KNOWN_TOOLS.has(e2.tool) && key === `${e2.tool}:${e2.sessionId}`;
    });
    return wellFormed ? new Set(pairs.map(([, ent]) => ent.sessionId)) : void 0;
  } catch {
    return void 0;
  }
}
function isKnownSession(sourceSession, known) {
  if (typeof sourceSession !== "string" || sourceSession.length === 0) return false;
  if (known.has(sourceSession)) return true;
  if (sourceSession.length < SESSION_ID_PREFIX_MIN) return false;
  for (const k2 of known) {
    if (k2.length < SESSION_ID_PREFIX_MIN) continue;
    if (k2.startsWith(sourceSession) || sourceSession.startsWith(k2)) return true;
  }
  return false;
}
function isStaleProvenance(sourceSessions, known) {
  return !sourceSessions.some((s) => isKnownSession(s, known));
}
var KNOWN_TOOLS, SESSION_ID_PREFIX_MIN;
var init_known_sessions = __esm({
  "src/memory/known-sessions.ts"() {
    "use strict";
    init_index_store();
    KNOWN_TOOLS = /* @__PURE__ */ new Set(["claude", "copilot", "codex"]);
    SESSION_ID_PREFIX_MIN = 8;
  }
});

// src/memory/evidence-time.ts
import { createHash } from "node:crypto";
import { existsSync as existsSync12, readFileSync as readFileSync10 } from "node:fs";
import { join as join16, resolve as resolve3 } from "node:path";
function plausible(t2, nowMs) {
  return t2 !== null && t2 >= MIN_PLAUSIBLE_MS && t2 <= nowMs + FUTURE_SLACK_MS ? t2 : null;
}
function candidateAt(row) {
  return row.local !== void 0 ? row.local : row.remote ?? null;
}
function readRows(read) {
  try {
    const parsed = read();
    if (!parsed || parsed.version !== 1 || typeof parsed.entries !== "object" || parsed.entries === null) return {};
    return parsed.entries;
  } catch {
    return {};
  }
}
function loadSessionTimes(repoPath, opts = {}) {
  const nowMs = opts.nowMs ?? Date.now();
  const times = new SessionTimes();
  const ingest = (rows, origin) => {
    for (const [key, row] of Object.entries(rows)) {
      if (!row || typeof row !== "object") continue;
      const r2 = row;
      if (typeof r2.sessionId !== "string" || r2.sessionId.length === 0) continue;
      if (typeof r2.tool !== "string" || !KNOWN_TOOLS.has(r2.tool) || key !== `${r2.tool}:${r2.sessionId}`) continue;
      times.add({
        key,
        sessionId: r2.sessionId,
        shortId: typeof r2.shortId === "string" && r2.shortId.length > 0 ? r2.shortId : null,
        project: typeof r2.project === "string" && r2.project ? r2.project : null,
        at: plausible(epochMs(r2.endedAt), nowMs) ?? plausible(epochMs(r2.startedAt), nowMs)
      }, origin);
    }
  };
  ingest(readRows(() => loadIndex(repoPath)), "local");
  const overlay = opts.overlayRoot === void 0 ? aggregatedOverlayPath() : opts.overlayRoot;
  if (overlay && resolve3(overlay) !== resolve3(repoPath)) {
    const file = join16(overlay, AGGREGATED_SESSION_INDEX_REL);
    if (existsSync12(file)) ingest(readRows(() => JSON.parse(readFileSync10(file, "utf8"))), "aggregated");
  }
  return times;
}
function effectiveScope(e) {
  return realIdent(e.scope) ?? deriveMemoryIdentity({ id: typeof e.id === "string" ? e.id : "", project: e.project ?? null }).scope;
}
function entryProject(e) {
  if (!e) return null;
  const project = realIdent(e.project);
  if (project !== null) return project === "_global" ? null : project;
  const scope = effectiveScope({ id: e.id ?? "", project: e.project ?? null, scope: e.scope });
  return scope.startsWith("project:") && scope.length > "project:".length ? scope.slice("project:".length) : null;
}
function evidenceOf(entry, times, use = "fact") {
  const project = entryProject(entry);
  let observedAt = null;
  const sessions = [];
  const unverifiedSessions = [];
  for (const s of cited(entry)) {
    const row = times.resolve(s, project);
    const at = row ? use === "candidate" ? candidateAt(row) : row.at : null;
    if (at === null) {
      unverifiedSessions.push(s);
      continue;
    }
    sessions.push(s);
    observedAt = observedAt === null ? at : Math.max(observedAt, at);
  }
  return { observedAt, sessions, unverifiedSessions, complete: sessions.length > 0 && unverifiedSessions.length === 0 };
}
function rankingTime(entry, times) {
  const written = epochMs(entry.updatedAt);
  const ev = evidenceOf(entry, times);
  if (!ev.complete || ev.observedAt === null) return written;
  return written === null ? ev.observedAt : Math.min(written, ev.observedAt);
}
function view(e) {
  return {
    observedAt: e.observedAt === null ? null : new Date(e.observedAt).toISOString(),
    sessions: e.sessions,
    unverifiedSessions: e.unverifiedSessions
  };
}
function newEvidence(item, target, times) {
  const tProject = entryProject(target);
  const iProject = entryProject(item);
  const targetRaw = new Set(cited(target));
  const targetKeys = /* @__PURE__ */ new Set();
  for (const s of targetRaw) {
    const r2 = times.resolve(s, tProject);
    if (r2) targetKeys.add(r2.key);
  }
  const fresh = cited(item).filter((s) => {
    if (targetRaw.has(s)) return false;
    const r2 = times.resolve(s, iProject);
    return !(r2 && targetKeys.has(r2.key));
  });
  return evidenceOf({ id: item.id, sourceSessions: fresh, project: item.project, scope: item.scope }, times, "candidate");
}
function carriesReceipts(item, target, times) {
  const theirs = cited(target);
  if (theirs.length === 0) return false;
  const ours = new Set(cited(item));
  const iProject = entryProject(item);
  const ourKeys = /* @__PURE__ */ new Set();
  for (const s of ours) {
    const r2 = times.resolve(s, iProject);
    if (r2) ourKeys.add(r2.key);
  }
  const tProject = entryProject(target);
  return theirs.every((s) => {
    if (ours.has(s)) return true;
    const r2 = times.resolve(s, tProject);
    return !!r2 && ourKeys.has(r2.key);
  });
}
function compareEvidence(fresh, target) {
  if (!target.complete || target.observedAt === null) return "unverified-target";
  if (fresh.observedAt === null) return "no-new-evidence";
  return fresh.observedAt > target.observedAt ? "newer" : "not-newer";
}
function isCurrent(e) {
  return e.status !== "superseded" && e.status !== "archived";
}
function claimChanged(prior, priorBody, entry, body) {
  if (priorBody === null) return true;
  return text(prior.title) !== text(entry.title) || text(prior.summary) !== text(entry.summary) || text(priorBody) !== text(body) || day(prior.validFrom) !== day(entry.validFrom) || day(prior.validTo) !== day(entry.validTo) || authoredStatus(prior.status) !== authoredStatus(entry.status);
}
function factVersion(entry, body) {
  if (!entry) return "absent";
  const canon = JSON.stringify([
    entry.id,
    entry.type,
    entry.scope,
    entry.project ?? null,
    text(entry.title),
    text(entry.summary),
    String(entry.status),
    day(entry.validFrom),
    day(entry.validTo),
    entry.supersedes ?? null,
    [...cited(entry)].sort(),
    body === null ? null : text(body)
  ]);
  return createHash("sha256").update(canon).digest("hex").slice(0, 12);
}
function readStoredBody(root, entry) {
  try {
    const abs = join16(root, canonicalMemoryPath(entry));
    assertNoSymlinkedComponent(root, abs, "evidence-time");
    const md = readFileSync10(abs, "utf8").replace(/\r\n/g, "\n");
    const fm = md.match(/^---\n[\s\S]*?\n---\n?/);
    if (!fm) return null;
    return md.slice(fm[0].length).replace(/^\n+/, "").replace(/^# [^\n]*\n?/, "");
  } catch {
    return null;
  }
}
function effectiveEntry(entry, prior, overlayCopy) {
  const e = { ...entry };
  if (prior && prior.status === "archived") e.status = "archived";
  else if (e.status !== "active" && e.status !== "superseded" && e.status !== "pinned") e.status = "active";
  const uni = (next, ...prev) => Array.from(/* @__PURE__ */ new Set([
    ...prev.flatMap((p2) => Array.isArray(p2) ? p2 : []),
    ...Array.isArray(next) ? next : []
  ]));
  e.sourceSessions = uni(e.sourceSessions, prior?.sourceSessions, overlayCopy?.sourceSessions);
  e.sourceFiles = uni(e.sourceFiles, prior?.sourceFiles, overlayCopy?.sourceFiles);
  e.sourceCommits = uni(e.sourceCommits, prior?.sourceCommits, overlayCopy?.sourceCommits);
  return e;
}
function keepsEvidence(item, target, times) {
  return carriesReceipts(item, target, times) || cited(item).length === 0 && cited(target).length === 0;
}
function checkTimeOrder(items, state) {
  const local = { ...state.local };
  const seen = { ...state.view };
  const source = { ...state.sources ?? {} };
  const sourceOf = (id) => source[id] ?? (state.local[id] ? "local" : "overlay");
  const batchBodies = /* @__PURE__ */ new Map();
  const bodyOf = (id, e) => batchBodies.has(id) ? batchBodies.get(id) : state.readBody(id, e);
  const out = [];
  items.forEach((it, index) => {
    const entry = it?.entry;
    if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || entry.id === "") return;
    const body = typeof it.body === "string" ? it.body : "";
    const verdict = (targetId, kind, target, sameValue) => {
      const fresh = newEvidence(entry, target, state.times);
      const targetEv = evidenceOf(target, state.times);
      const order = compareEvidence(fresh, targetEv);
      out.push({
        index,
        itemId: entry.id,
        targetId,
        kind,
        ...sameValue ? { sameValue } : {},
        order,
        blocked: order !== "newer",
        item: view(fresh),
        target: view(targetEv)
      });
    };
    const sup = supersedesId(entry);
    const supTarget = sup && sup !== entry.id ? seen[sup] : void 0;
    if (sup && supTarget && isCurrent(supTarget)) {
      const changed = claimChanged(supTarget, bodyOf(sup, supTarget), entry, body) || effectiveScope(entry) !== effectiveScope(supTarget) || entryProject(entry) !== entryProject(supTarget);
      if (changed) verdict(sup, "supersede", supTarget, false);
      else if (!keepsEvidence(entry, supTarget, state.times)) verdict(sup, "supersede", supTarget, true);
    }
    const prior = seen[entry.id];
    if (prior && isCurrent(prior) && claimChanged(prior, bodyOf(entry.id, prior), entry, body)) verdict(entry.id, "rewrite", prior, false);
    const eff = effectiveEntry(entry, local[entry.id], state.overlay?.[entry.id]);
    local[entry.id] = eff;
    seen[entry.id] = eff;
    source[entry.id] = "local";
    batchBodies.set(entry.id, body);
    if (sup && sup !== entry.id && local[sup] && local[sup].status !== "archived") {
      const flipped = { ...local[sup], status: "superseded" };
      local[sup] = flipped;
      if (sourceOf(sup) === "local") seen[sup] = flipped;
    }
  });
  return out;
}
function checkOverlaySupersedes(items, state) {
  const source = { ...state.sources ?? {} };
  const sourceOf = (id) => source[id] ?? (state.local[id] ? "local" : "overlay");
  const out = [];
  items.forEach((it, index) => {
    const entry = it?.entry;
    if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || entry.id === "") return;
    const sup = supersedesId(entry);
    const target = sup && sup !== entry.id ? state.view[sup] : void 0;
    if (sup && target && isCurrent(target) && sourceOf(sup) === "overlay") out.push({ index, itemId: entry.id, targetId: sup });
    source[entry.id] = "local";
  });
  return out;
}
function describeOverlaySupersede(v) {
  return `[item ${v.index}] "${v.itemId}" supersedes "${v.targetId}", which readers see from another device's memory: a write here cannot retire that copy, so both values would stay current \u2014 write the change under the same id "${v.targetId}" instead (the local copy then replaces the one readers see)`;
}
function affectedRows(entry) {
  const ids = /* @__PURE__ */ new Set([entry.id]);
  const sup = supersedesId(entry);
  if (sup) ids.add(sup);
  return [...ids].sort();
}
function rowVersions(state, entry) {
  return Object.fromEntries(affectedRows(entry).map((id) => {
    const e = state.view[id];
    return [id, factVersion(e, e ? state.readBody(id, e) : null)];
  }));
}
function combinedVersion(rows) {
  const canon = JSON.stringify(Object.keys(rows).sort().map((k2) => [k2, rows[k2]]));
  return createHash("sha256").update(canon).digest("hex").slice(0, 12);
}
function describeBlocked(v) {
  const at = typeof v.index === "number" ? `[item ${v.index}] ` : "";
  const what = v.kind === "supersede" ? `"${v.itemId}" superseding "${v.targetId}"${v.sameValue ? " with the same value" : ""}` : `"${v.itemId}" changing its current value in place`;
  const why = v.sameValue ? `it neither carries the current fact's receipts nor cites newer evidence, so the fact's evidence time would move backwards (${REASON[v.order]})` : REASON[v.order];
  return `${at}${what}: ${why} \u2014 new evidence ${when(v.item)}; current fact ${when(v.target)}`;
}
function loadFactState(repoPath, overlayRoot = aggregatedOverlayPath()) {
  const merged = resolveMemoryView(repoPath, overlayRoot);
  const overlay = merged.roots.overlay;
  return {
    local: loadMemoryIndex(repoPath).entries,
    view: merged.entries,
    sources: merged.sources,
    overlay: overlay ? loadMemoryIndex(overlay).entries : {},
    times: loadSessionTimes(repoPath, { overlayRoot }),
    readBody: (id, e) => readStoredBody(merged.sources[id] === "overlay" && overlay ? overlay : repoPath, e)
  };
}
var AGGREGATED_SESSION_INDEX_REL, MIN_PLAUSIBLE_MS, FUTURE_SLACK_MS, push, SessionTimes, realIdent, cited, text, day, authoredStatus, when, REASON;
var init_evidence_time = __esm({
  "src/memory/evidence-time.ts"() {
    "use strict";
    init_index_store();
    init_repo_data_dir();
    init_path_guard();
    init_dates();
    init_gate();
    init_known_sessions();
    init_index_store2();
    init_source_resolver();
    AGGREGATED_SESSION_INDEX_REL = `${REPO_DATA_DIR}/index.aggregated.json`;
    MIN_PLAUSIBLE_MS = Date.UTC(2e3, 0, 1);
    FUTURE_SLACK_MS = 24 * 3600 * 1e3;
    push = (m, k2, r2) => {
      const list = m.get(k2);
      if (list) list.push(r2);
      else m.set(k2, [r2]);
    };
    SessionTimes = class {
      byKey = /* @__PURE__ */ new Map();
      byId = /* @__PURE__ */ new Map();
      byShort = /* @__PURE__ */ new Map();
      memo = /* @__PURE__ */ new Map();
      /** Lookups that had to scan every session (exposed for tests). */
      scans = 0;
      add(row, origin = "local") {
        this.memo.clear();
        const had = this.byKey.get(row.key);
        if (had) {
          if (origin === "local") had.local = row.at;
          else had.remote = row.at;
          if (row.at !== null && (had.at === null || row.at > had.at)) had.at = row.at;
          if (had.project === null && row.project !== null) had.project = row.project;
          if (had.shortId === null && row.shortId !== null) {
            had.shortId = row.shortId;
            push(this.byShort, row.shortId, had);
          }
          return;
        }
        const r2 = { ...row, ...origin === "local" ? { local: row.at } : { remote: row.at } };
        this.byKey.set(r2.key, r2);
        push(this.byId, r2.sessionId, r2);
        if (r2.shortId) push(this.byShort, r2.shortId, r2);
      }
      get size() {
        return this.byKey.size;
      }
      /** Rows a cited id may name: its exact sessionId; otherwise every row whose
       *  recorded shortId equals it, plus — for an id of at least
       *  SESSION_ID_PREFIX_MIN chars — every sessionId in a prefix relation. */
      candidates(id) {
        const hit = this.memo.get(id);
        if (hit) return hit;
        let rows = this.byId.get(id) ?? [];
        if (rows.length === 0) {
          const found = new Set(this.byShort.get(id) ?? []);
          if (id.length >= SESSION_ID_PREFIX_MIN) {
            this.scans++;
            for (const [sid, list] of this.byId) {
              if (sid.length >= SESSION_ID_PREFIX_MIN && (sid.startsWith(id) || id.startsWith(sid))) for (const r2 of list) found.add(r2);
            }
          }
          rows = [...found];
        }
        this.memo.set(id, rows);
        return rows;
      }
      /** The one session identity a cited id names for an entry of `project`
       *  (null = any project), or null when none or more than one matches. The
       *  row's `at` is null when that session has no valid time. */
      resolve(id, project) {
        if (typeof id !== "string" || id.length === 0) return null;
        let rows = this.candidates(id);
        if (project !== null) rows = rows.filter((r2) => r2.project === project);
        return rows.length === 1 ? rows[0] : null;
      }
    };
    realIdent = (v) => typeof v === "string" && !isUnsetIdentValue(v) ? v.trim() : null;
    cited = (e) => e && Array.isArray(e.sourceSessions) ? e.sourceSessions.filter((s) => typeof s === "string" && s.length > 0) : [];
    text = (v) => typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : "";
    day = (v) => v === null || v === void 0 || v === "" ? null : calendarDate(v) ?? String(v);
    authoredStatus = (v) => v === "superseded" || v === "pinned" ? v : "active";
    when = (v) => v.observedAt ? `observed ${v.observedAt} (sessions: ${v.sessions.join(", ")})` : "no verified observation time";
    REASON = {
      "newer": "its new evidence is newer than the current fact",
      "not-newer": "its new evidence is not newer than the current fact",
      "no-new-evidence": "it cites no verified evidence beyond the current fact's own receipts",
      "unverified-target": "the current fact's evidence time is not verified (no receipts, or receipts without a verified time), so the order cannot be shown"
    };
  }
});

// src/commands/memory-write.ts
var memory_write_exports = {};
__export(memory_write_exports, {
  memoryWriteCmd: () => memoryWriteCmd
});
import { existsSync as existsSync13, readFileSync as readFileSync11 } from "node:fs";
async function memoryWriteCmd(opts) {
  if (!opts.inputPath || !existsSync13(opts.inputPath)) {
    throw new Error(`memory-write: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync11(opts.inputPath, "utf8"));
  const cfg = readPluginConfig();
  const idx = loadMemoryIndex(cfg.repoPath);
  const state = loadFactState(cfg.repoPath);
  for (const { entry } of items) {
    if (isGatedChange(entry, state.view) || isGatedChange(entry, idx.entries)) {
      throw new Error(
        `memory-write: refusing gated change targeting "${targetKey(entry)}" (core/procedural/pinned, or it edits/supersedes one) \u2014 use memory-propose`
      );
    }
  }
  assertNoMergedLeak(idx.entries, items, "memory-apply", state.overlay);
  const crossDevice = checkOverlaySupersedes(items, state);
  if (crossDevice.length > 0) {
    throw new Error(
      `memory-write: refused the whole batch, nothing was written \u2014 ${crossDevice.length} item(s) supersede a fact from another device:
` + crossDevice.map((v) => `  - ${describeOverlaySupersede(v)}`).join("\n")
    );
  }
  const order = checkTimeOrder(items, state);
  const blocked = order.filter((v) => v.blocked);
  if (blocked.length > 0) {
    const listed = [...new Set(blocked.map((v) => v.index))].sort((a, b2) => a - b2).join(", ");
    throw new Error(
      `memory-write: refused the whole batch, nothing was written \u2014 ${blocked.length} change(s) to a current fact lack verified newer evidence (item index ${listed}, 0-based):
` + blocked.map((v) => `  - ${describeBlocked(v)}`).join("\n") + `
Write the other items with memory-write, and queue only the listed items with memory-propose for review. Observation time comes from the session index of sourceSessions; do not change sourceSessions to get past this.`
    );
  }
  const report = applyMemoryItems(cfg.repoPath, items, { overlay: state.overlay });
  if (order.length > 0) report.timeOrder = order.map(({ index: _index, ...v }) => v);
  return report;
}
var init_memory_write = __esm({
  "src/commands/memory-write.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store2();
    init_apply();
    init_gate();
    init_evidence_time();
  }
});

// src/_shared/frontmatter.ts
function readFrontmatterBlock(md) {
  const text2 = md.replace(/\r\n/g, "\n");
  const m = text2.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  const lines = text2.split("\n");
  const close = 1 + m[1].split("\n").length;
  const headingIdx = lines.findIndex((l) => H1_LINE.test(l));
  if (headingIdx !== -1) {
    let delimiters = 0;
    for (let i2 = 1; i2 < headingIdx; i2++) if (lines[i2] === "---") delimiters++;
    if (delimiters !== 1) return null;
    if (lines[close] !== "---" || lines[close + 1] !== "" || headingIdx !== close + 2) return null;
  }
  const fm = /* @__PURE__ */ Object.create(null);
  for (const line3 of m[1].split("\n")) {
    const i2 = line3.indexOf(":");
    if (i2 === -1) continue;
    const key = line3.slice(0, i2).trim();
    if (key in fm) return null;
    fm[key] = line3.slice(i2 + 1).trim();
  }
  return fm;
}
var H1_LINE;
var init_frontmatter = __esm({
  "src/_shared/frontmatter.ts"() {
    "use strict";
    H1_LINE = /^#(?: |$)/;
  }
});

// src/memory/parse.ts
function parseArr(v) {
  const t2 = (v ?? "").trim();
  if (t2 === "[]" || t2 === "" || t2 === "undefined" || t2 === "null") return [];
  return t2.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean);
}
function parseScalar(v) {
  const t2 = (v ?? "").trim();
  return t2 === "null" || t2 === "undefined" || t2 === "" ? null : t2;
}
function parseDate(v) {
  const t2 = (v ?? "").trim();
  return t2 === "undefined" || t2 === "null" ? "" : t2;
}
function parseNum(v, fallback) {
  const t2 = (v ?? "").trim();
  if (t2 === "" || t2 === "undefined" || t2 === "null") return fallback;
  const n = Number(t2);
  return Number.isFinite(n) ? n : fallback;
}
function coerceTrust(v) {
  const t2 = v.trim();
  return t2 === "trusted" || t2 === "untrusted" ? t2 : "unknown";
}
function deriveLegacyTrust(sourceSessions, sourceCommits, scope, project) {
  const ownProvenance = sourceSessions.length > 0 || sourceCommits.length > 0;
  const projectScoped = scope === "global" || scope === "user" || project !== null;
  return ownProvenance && projectScoped ? "trusted" : "unknown";
}
function parseMemoryMarkdown(md) {
  const fm = readFrontmatterBlock(md);
  if (!fm) return null;
  if (!fm.id || !fm.type) return null;
  const scope = fm.scope;
  const project = parseScalar(fm.project);
  const sourceSessions = parseArr(fm.sourceSessions ?? "[]");
  const sourceCommits = parseArr(fm.sourceCommits ?? "[]");
  const trust = fm.trust !== void 0 ? coerceTrust(fm.trust) : deriveLegacyTrust(sourceSessions, sourceCommits, scope, project);
  const evidence = parseArr(fm.evidence);
  const statusRaw = (fm.status ?? "").trim();
  const status = statusRaw === "" || statusRaw === "undefined" || statusRaw === "null" ? "active" : statusRaw;
  return {
    id: fm.id,
    type: fm.type,
    scope,
    project,
    title: fm.title ?? "",
    summary: fm.summary ?? "",
    path: "",
    // filled by caller from the file path
    status,
    confidence: parseNum(fm.confidence, 0.5),
    importance: parseNum(fm.importance, 0),
    createdAt: parseDate(fm.createdAt),
    updatedAt: parseDate(fm.updatedAt),
    validFrom: parseScalar(fm.validFrom ?? "null"),
    validTo: parseScalar(fm.validTo ?? "null"),
    sourceSessions,
    sourceCommits,
    sourceFiles: parseArr(fm.sourceFiles ?? "[]"),
    supersedes: parseScalar(fm.supersedes ?? "null"),
    entities: parseArr(fm.entities ?? "[]"),
    ...evidence.length > 0 ? { evidence } : {},
    trust,
    originDevice: parseScalar(fm.originDevice ?? "null"),
    accessCount: 0,
    lastAccess: null,
    archivedAt: parseScalar(fm.archivedAt ?? "null"),
    archivedReason: parseScalar(fm.archivedReason ?? "null")
  };
}
var init_parse = __esm({
  "src/memory/parse.ts"() {
    "use strict";
    init_frontmatter();
  }
});

// src/_shared/heal-frontmatter.ts
function healUndefinedFrontmatter(md, fallbackDate) {
  const m = md.match(/^(---\r?\n)([\s\S]*?)(\r?\n---)/);
  if (!m) return null;
  const before = m[2];
  const after = before.replace(/^(project|validFrom|validTo|supersedes|originDevice|relatedTo):[ \t]*undefined[ \t]*(\r?)$/gm, "$1: null$2").replace(/^status:[ \t]*undefined[ \t]*(\r?)$/gm, "status: active$1").replace(/^confidence:[ \t]*(?:undefined|null)[ \t]*(\r?)$/gm, "confidence: 0.5$1").replace(/^importance:[ \t]*(?:undefined|null)[ \t]*(\r?)$/gm, "importance: 0$1").replace(/^(sourceSessions|sourceCommits|sourceFiles|entities|aliases|sourceMemoryIds|relatedEntities|tags|sources):[ \t]*undefined[ \t]*(\r?)$/gm, "$1: []$2").replace(/^(createdAt|updatedAt):[ \t]*(?:undefined|null)[ \t]*(\r?)$/gm, `$1: ${fallbackDate}$2`);
  if (after === before) return null;
  return m[1] + after + m[3] + md.slice(m[0].length);
}
var init_heal_frontmatter = __esm({
  "src/_shared/heal-frontmatter.ts"() {
    "use strict";
  }
});

// src/commands/memory-index.ts
var memory_index_exports = {};
__export(memory_index_exports, {
  memoryIndexCmd: () => memoryIndexCmd
});
import { existsSync as existsSync14, readFileSync as readFileSync12, readdirSync as readdirSync2, writeFileSync as writeFileSync9, statSync as statSync2 } from "node:fs";
import { join as join17, relative as relative2, sep as sep3 } from "node:path";
function isDerivedMemoryPath(memRoot, abs) {
  const rel = relative2(memRoot, abs);
  if (rel.startsWith("..")) return false;
  return DERIVED_MEMORY_SUBTREES.has(rel.split(sep3)[0]);
}
function walkMd(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries;
    try {
      entries = readdirSync2(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p2 = join17(cur, e.name);
      if (e.isDirectory()) stack.push(p2);
      else if (e.isFile() && e.name.endsWith(".md")) out.push(p2);
    }
  }
  return out;
}
async function memoryIndexCmd() {
  const cfg = readPluginConfig();
  const memRoot = join17(cfg.repoPath, "memory");
  const idx = emptyMemoryIndex();
  let indexed = 0;
  let healed = 0;
  let skipped = 0;
  assertNoSymlinkedComponent(cfg.repoPath, memRoot, "memory-index");
  if (existsSync14(memRoot)) {
    for (const abs of walkMd(memRoot)) {
      if (isDerivedMemoryPath(memRoot, abs)) continue;
      let md = readFileSync12(abs, "utf8");
      const mtimeDate = new Date(statSync2(abs).mtimeMs).toISOString().slice(0, 10);
      const fixed = healUndefinedFrontmatter(md, mtimeDate);
      if (fixed !== null) {
        writeFileSync9(abs, fixed);
        md = fixed;
        healed++;
      }
      const entry = parseMemoryMarkdown(md);
      if (!entry) {
        skipped++;
        continue;
      }
      entry.path = relative2(cfg.repoPath, abs);
      upsertMemory(idx, entry);
      indexed++;
    }
  }
  saveMemoryIndex(cfg.repoPath, idx);
  return { indexed, healed, skipped };
}
var DERIVED_MEMORY_SUBTREES;
var init_memory_index = __esm({
  "src/commands/memory-index.ts"() {
    "use strict";
    init_plugin_config();
    init_types2();
    init_index_store2();
    init_parse();
    init_heal_frontmatter();
    init_path_guard();
    DERIVED_MEMORY_SUBTREES = /* @__PURE__ */ new Set(["_primer", "entities", "qa"]);
  }
});

// src/commands/skip-write.ts
var skip_write_exports = {};
__export(skip_write_exports, {
  skipWriteCmd: () => skipWriteCmd
});
import { readFileSync as readFileSync13 } from "node:fs";
async function skipWriteCmd(opts) {
  if (!opts.inputPath) throw new Error("skip-write requires --input <path>");
  const cfg = readPluginConfig();
  const idx = loadSkips(cfg.repoPath);
  const raw = JSON.parse(readFileSync13(opts.inputPath, "utf8"));
  const sessions = Array.isArray(raw) ? raw : Array.isArray(raw?.sessions) ? raw.sessions : null;
  if (sessions === null) {
    throw new Error("skip-write: --input must be an array of {sessionId,reason?} or {sessions:[...]}");
  }
  for (const s of sessions) {
    if (!s || typeof s.sessionId !== "string" || s.reason !== void 0 && typeof s.reason !== "string") {
      throw new Error("skip-write: each item must be { sessionId: string, reason?: string }");
    }
  }
  const at = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const added = upsertSkips(idx, sessions, at);
  saveSkips(cfg.repoPath, idx);
  return { skipped: added, total: Object.keys(idx.sessions).length };
}
var init_skip_write = __esm({
  "src/commands/skip-write.ts"() {
    "use strict";
    init_plugin_config();
    init_skip_store();
  }
});

// src/memory/tokenize.ts
function asciiWords(s) {
  return s.toLowerCase().split(/[^a-z0-9_]+/).filter((t2) => t2.length > 1);
}
function hanPairs(s) {
  const pairs = [];
  for (const run2 of s.match(/\p{Script=Han}+/gu) ?? []) {
    const chars = Array.from(run2);
    for (let i2 = 0; i2 + 1 < chars.length; i2++) pairs.push(chars[i2] + chars[i2 + 1]);
  }
  return pairs;
}
function tokenize(s) {
  return [...asciiWords(s), ...hanPairs(s)];
}
function isCodeWord(w) {
  return /[a-z0-9][A-Z]/.test(w) || /[A-Za-z0-9]_[A-Za-z0-9]/.test(w) || /^[A-Za-z]\w*(?:Error|Exception)$/.test(w) || ERRNO.test(w) || /\w\/\w/.test(w) || /^[\w-]{2,}(?:\.[\w-]+)*\.[A-Za-z]\w*$/.test(w);
}
function codeSignals(query) {
  const quoted = Array.from(query.matchAll(/`([^`\n]+)`/g), (m) => trimPath(m[1].trim()));
  const words = (query.match(/[\w./~-]+/g) ?? []).map(trimPath).filter(isCodeWord);
  const all = [...quoted, ...words].map((s) => s.toLowerCase());
  return [...new Set(all)].filter((s) => s.length >= 3 && !/\p{Script=Han}/u.test(s));
}
function codeSignalMatcher(query) {
  const patterns = codeSignals(query).map((s) => new RegExp(`(?<![a-z0-9_])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9_]|\\.[a-z0-9_])`));
  return (text2) => {
    const hay = text2.toLowerCase();
    return patterns.filter((re) => re.test(hay)).length;
  };
}
var CODE_SIGNAL_BONUS, ERRNO, trimPath;
var init_tokenize = __esm({
  "src/memory/tokenize.ts"() {
    "use strict";
    CODE_SIGNAL_BONUS = 3;
    ERRNO = /^E(?:ACCES|ADDRINUSE|AGAIN|BADF|BUSY|CONNREFUSED|CONNRESET|EXIST|INVAL|ISDIR|MFILE|NOENT|NOMEM|NOSPC|NOTDIR|NOTEMPTY|NOTFOUND|PERM|PIPE|ROFS|TIMEDOUT)$/i;
    trimPath = (s) => s.replace(/^[./~]+|[./~]+$/g, "");
  }
});

// src/memory/score.ts
function num(v, dflt = 0) {
  return typeof v === "number" && isFinite(v) ? v : dflt;
}
function asArray2(v) {
  return Array.isArray(v) ? v : [];
}
function keywordText(e) {
  const str2 = (v) => typeof v === "string" ? v : "";
  return `${str2(e.title)} ${str2(e.summary)} ${asArray2(e.entities).join(" ")}`;
}
function asciiQueryWords(text2) {
  return new Set(asciiWords(text2));
}
function matchesAnyAsciiWord(e, words) {
  return asciiWords(keywordText(e)).some((t2) => words.has(t2));
}
function contentHanPairs(queryText) {
  if (!WORD_SEGMENTER) return hanPairs(queryText);
  const segs = Array.from(WORD_SEGMENTER.segment(queryText), (s) => s.segment);
  let text2 = "";
  for (let i2 = 0; i2 < segs.length; ) {
    let end = -1;
    let joined = "";
    for (let j2 = i2; j2 < segs.length && joined.length < FUNCTION_WORD_MAX; j2++) {
      joined += segs[j2];
      if (CJK_FUNCTION_WORDS.has(joined)) end = j2;
    }
    if (end >= 0) {
      text2 += " ";
      i2 = end + 1;
    } else {
      text2 += segs[i2];
      i2 += 1;
    }
  }
  return hanPairs(text2);
}
function namedByQuery(e, queryText) {
  const query = trimEdges(queryText);
  const label = TASK_LABEL.exec(queryText);
  const topic = label ? trimEdges(queryText.slice(label[0].length)) : null;
  const quotes = QUOTE_PATTERNS.flatMap((re) => Array.from(queryText.matchAll(re), (m) => m[1].trim().toLowerCase()));
  return [e.title, ...asArray2(e.entities)].some((raw) => {
    if (typeof raw !== "string" || hanPairs(raw).length === 0) return false;
    const name = trimEdges(raw);
    return name === query || name === topic || quotes.includes(raw.trim().toLowerCase());
  });
}
function usedIds(hits, queryText, limit) {
  const words = asciiWords(queryText);
  const pairs = new Set(contentHanPairs(queryText));
  return hits.slice(0, limit).filter((h2) => {
    if (h2.whyRecalled.includes("file\xD7") || h2.whyRecalled.includes("commit\xD7")) return true;
    const hay = new Set(tokenize(keywordText(h2)));
    if (words.some((w) => hay.has(w))) return true;
    if (namedByQuery(h2, queryText)) return true;
    let matched = 0;
    for (const pair of pairs) if (hay.has(pair)) matched++;
    return matched >= 2 || matched === 1 && pairs.size === 1 && words.length === 0;
  }).map((h2) => h2.id);
}
function isArchived(e) {
  return e.status === "archived";
}
function isEligible(e, q2) {
  if (e.status === "superseded" || isArchived(e)) return false;
  const validToDate = calendarDate(e.validTo);
  if (validToDate !== null && validToDate <= (calendarDate(q2.now) ?? q2.now)) return false;
  if (q2.type && e.type !== q2.type) return false;
  if (e.scope === "global" || e.scope === "user") return true;
  if (q2.project && e.scope === `project:${q2.project}`) return true;
  return q2.project === null;
}
function scoreMemories(entries, q2) {
  return rankMemories(entries.filter((e) => isEligible(e, q2)), q2);
}
function scoreArchived(entries, q2) {
  return rankMemories(entries.filter(isArchived), q2);
}
function rankMemories(list, q2) {
  const qTokens = new Set(tokenize(q2.text));
  const codeHits = codeSignalMatcher(q2.text);
  const out = [];
  const ranked = list.filter((e) => typeof e.id === "string" && e.id !== "");
  const texts = qTokens.size > 0 ? ranked.map(keywordText) : [];
  const keyword = keywordWeighting(texts.map(tokenize), qTokens);
  for (const [i2, e] of ranked.entries()) {
    let score = 0;
    const why = [];
    if (qTokens.size > 0) {
      const { hits, score: weighted } = keyword(i2);
      if (hits > 0) {
        score += IMPORTANCE_CAP + 0.1 + weighted;
        why.push(`keyword\xD7${hits}`);
      }
      const code = hits > 0 ? codeHits(texts[i2]) : 0;
      if (code > 0) {
        score += code * CODE_SIGNAL_BONUS;
        why.push(`code\xD7${code}`);
      }
    }
    if (q2.project && e.scope === `project:${q2.project}`) {
      score += 4;
      why.push("scope:project");
    }
    if (e.scope === "global" || e.scope === "user") {
      score += 2;
      why.push(`scope:${e.scope}`);
    }
    if (e.status === "pinned") {
      score += 3;
      why.push("pinned");
    }
    const qf = new Set(q2.files ?? []);
    const fileHit = asArray2(e.sourceFiles).filter((f) => qf.has(f)).length;
    if (fileHit > 0) {
      score += fileHit * 3;
      why.push(`file\xD7${fileHit}`);
    }
    const qc = new Set(q2.commits ?? []);
    const commitHit = asArray2(e.sourceCommits).filter((c3) => qc.has(c3)).length;
    if (commitHit > 0) {
      score += commitHit * 3;
      why.push(`commit\xD7${commitHit}`);
    }
    score += recencyBoost(q2.sessionTimes ? rankingTime(e, q2.sessionTimes) : epochMs(e.updatedAt), q2.now);
    const importance = num(e.importance);
    score += Math.min(importance, IMPORTANCE_CAP);
    score += Math.min(num(e.accessCount), 5) * 0.5;
    if (importance >= 3) why.push(`importance:${importance}`);
    out.push({ entry: e, score, whyRecalled: why.join(" ") || "scope-eligible" });
  }
  out.sort((a, b2) => b2.score - a.score || String(a.entry.id ?? "").localeCompare(String(b2.entry.id ?? "")));
  return out;
}
function keywordWeighting(docs, qTokens) {
  const sets = docs.map((d) => new Set(d));
  const idf = /* @__PURE__ */ new Map();
  for (const t2 of qTokens) {
    const df = sets.filter((d) => d.has(t2)).length;
    if (df > 0) idf.set(t2, Math.log(1 + (sets.length - df + 0.5) / (df + 0.5)));
  }
  const meanIdf = [...idf.values()].reduce((a, b2) => a + b2, 0) / (idf.size || 1);
  const avgLen = docs.reduce((a, d) => a + d.length, 0) / (docs.length || 1);
  return (i2) => {
    let hits = 0, weight = 0;
    for (const [t2, w] of idf) if (sets[i2].has(t2)) {
      hits++;
      weight += w / meanIdf;
    }
    const norm = avgLen > 0 ? (LENGTH_K1 + 1) / (1 + LENGTH_K1 * (1 - LENGTH_B + LENGTH_B * docs[i2].length / avgLen)) : 1;
    return { hits, score: 5 * weight * norm };
  };
}
function recencyBoost(stampMs, now2) {
  if (stampMs === null) return 0;
  const days = (Date.parse(now2) - stampMs) / 864e5;
  if (!isFinite(days)) return 0;
  if (days <= 7) return 2;
  if (days <= 30) return 1;
  return 0;
}
var CJK_FUNCTION_WORDS, FUNCTION_WORD_MAX, Segmenter, WORD_SEGMENTER, QUOTE_MARKS, QUOTE_PATTERNS, TASK_LABEL, trimEdges, IMPORTANCE_CAP, LENGTH_K1, LENGTH_B;
var init_score = __esm({
  "src/memory/score.ts"() {
    "use strict";
    init_dates();
    init_evidence_time();
    init_tokenize();
    CJK_FUNCTION_WORDS = /* @__PURE__ */ new Set([
      "\u4E3A\u4EC0\u4E48",
      "\u600E\u4E48\u6837",
      "\u6709\u6CA1\u6709",
      "\u662F\u4E0D\u662F",
      "\u4F1A\u4E0D\u4F1A",
      "\u8981\u4E0D\u8981",
      "\u80FD\u4E0D\u80FD",
      "\u600E\u4E48",
      "\u600E\u6837",
      "\u5982\u4F55",
      "\u4EC0\u4E48",
      "\u4E3A\u4F55",
      "\u54EA\u4E9B",
      "\u54EA\u4E2A",
      "\u54EA\u91CC",
      "\u662F\u5426",
      "\u80FD\u5426",
      "\u53EF\u4EE5",
      "\u80FD\u591F",
      "\u624D\u80FD",
      "\u9700\u8981",
      "\u5E94\u8BE5",
      "\u4E4B\u524D",
      "\u4EE5\u524D",
      "\u4E0A\u6B21",
      "\u4E4B\u540E",
      "\u4EE5\u540E",
      "\u65F6\u5019",
      "\u73B0\u5728",
      "\u5DF2\u7ECF",
      "\u4E00\u4E0B",
      "\u4E00\u76F4",
      "\u7136\u540E",
      "\u6211\u4EEC",
      "\u4F60\u4EEC",
      "\u4ED6\u4EEC",
      "\u8FD9\u4E2A",
      "\u90A3\u4E2A",
      "\u8FD9\u4E9B",
      "\u90A3\u4E9B",
      "\u8FD9\u6837",
      "\u90A3\u6837",
      "\u8FD9\u91CC",
      "\u90A3\u91CC",
      "\u5982\u679C",
      "\u4F46\u662F",
      "\u56E0\u4E3A",
      "\u6240\u4EE5",
      "\u6216\u8005",
      "\u8FD8\u662F",
      "\u800C\u4E14",
      "\u5E76\u4E14"
    ]);
    FUNCTION_WORD_MAX = Math.max(...[...CJK_FUNCTION_WORDS].map((w) => w.length));
    Segmenter = globalThis.Intl?.Segmenter;
    WORD_SEGMENTER = Segmenter ? new Segmenter("zh", { granularity: "word" }) : null;
    QUOTE_MARKS = [["\u300C", "\u300D"], ["\u300E", "\u300F"], ["\u201C", "\u201D"], ["\u2018", "\u2019"], ["\u300A", "\u300B"], ['"', '"'], ["'", "'"], ["`", "`"]];
    QUOTE_PATTERNS = QUOTE_MARKS.map(([l, r2]) => new RegExp(`${l}([^${l}${r2}]*)${r2}`, "gu"));
    TASK_LABEL = /^\s*(?:todo|fixme)\s*[:：]/iu;
    trimEdges = (s) => s.toLowerCase().replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, "");
    IMPORTANCE_CAP = 3;
    LENGTH_K1 = 1.2;
    LENGTH_B = 0.3;
  }
});

// src/memory/usage-store.ts
import { createHash as createHash2 } from "node:crypto";
import { existsSync as existsSync15, mkdirSync as mkdirSync9, readFileSync as readFileSync14 } from "node:fs";
import { join as join18, resolve as resolve4 } from "node:path";
function usageDir(repoPath) {
  const repoHash = createHash2("sha256").update(resolve4(repoPath)).digest("hex").slice(0, 12);
  return join18(memariumHome(), "usage", repoHash);
}
function usageFile(repoPath) {
  return join18(usageDir(repoPath), "access.json");
}
function guardUsagePath(targetAbs) {
  assertNoSymlinkedComponent(memariumHome(), targetAbs, "usage-store");
}
function loadUsage(repoPath) {
  let file;
  try {
    file = usageFile(repoPath);
  } catch {
    return {};
  }
  try {
    guardUsagePath(file);
  } catch {
    return {};
  }
  if (!existsSync15(file)) return {};
  let parsed;
  try {
    parsed = JSON.parse(readFileSync14(file, "utf8"));
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
  const out = {};
  for (const [id, v] of Object.entries(parsed)) {
    if (!v || typeof v !== "object") continue;
    const count = v.count;
    const lastAccess = v.lastAccess;
    if (typeof count === "number" && isFinite(count)) {
      out[id] = {
        count: Math.max(0, Math.floor(count)),
        lastAccess: typeof lastAccess === "string" ? lastAccess : ""
      };
    }
  }
  return out;
}
function saveUsage(repoPath, usage) {
  const dir = usageDir(repoPath);
  guardUsagePath(dir);
  mkdirSync9(dir, { recursive: true });
  writeFileAtomicSync(usageFile(repoPath), JSON.stringify(usage, null, 2) + "\n");
}
function bumpUsage(repoPath, ids, now2) {
  if (ids.length === 0) return;
  const usage = loadUsage(repoPath);
  for (const id of new Set(ids)) {
    const rec = usage[id] ?? { count: 0, lastAccess: "" };
    rec.count += 1;
    rec.lastAccess = now2;
    usage[id] = rec;
  }
  saveUsage(repoPath, usage);
}
function overlayUsage(entries, usage) {
  for (const e of entries) {
    const rec = usage[e.id];
    if (rec) {
      e.accessCount = rec.count;
      if (rec.lastAccess) e.lastAccess = rec.lastAccess;
    }
  }
}
var init_usage_store = __esm({
  "src/memory/usage-store.ts"() {
    "use strict";
    init_atomic_write();
    init_path_guard();
    init_memarium_home();
  }
});

// src/memory/primer.ts
function num2(v, dflt) {
  return typeof v === "number" && isFinite(v) ? v : dflt;
}
function eligible(entries, type, project, now2, sessionTimes) {
  const nowDate = calendarDate(now2) ?? now2;
  const signal = /* @__PURE__ */ new Map();
  const signalOf = (e) => {
    let t2 = signal.get(e);
    if (t2 === void 0) {
      t2 = (sessionTimes ? rankingTime(e, sessionTimes) : null) ?? -Infinity;
      signal.set(e, t2);
    }
    return t2;
  };
  return entries.filter((e) => e.status !== "superseded" && !isArchived(e) && e.type === type).filter((e) => {
    const v = calendarDate(e.validTo);
    return v === null || v > nowDate;
  }).filter((e) => e.scope === "global" || e.scope === "user" || e.project === project).filter((e) => type !== "semantic" || (e.trust ?? "unknown") === "trusted").sort((a, b2) => num2(b2.importance, 0) - num2(a.importance, 0) || num2(b2.confidence, 0.5) - num2(a.confidence, 0.5) || (sessionTimes ? Math.sign(signalOf(b2) - signalOf(a)) || 0 : b2.updatedAt > a.updatedAt ? 1 : b2.updatedAt < a.updatedAt ? -1 : 0) || a.title.localeCompare(b2.title));
}
function bullet(e, shape, body) {
  const tentative = typeof e.confidence === "number" && e.confidence < TENTATIVE_BELOW ? " _(tentative)_" : "";
  const head = `- **${e.title}**${tentative}`;
  if (shape === "body" && body !== void 0) return `${head}

${body.split("\n").map((l) => l ? `  ${l}` : "").join("\n")}`;
  if (shape === "summary" || shape === "body") return `${head} \u2014 ${e.summary}`;
  if (shape === "title-note") return `${head} \u2014 _(too long for the startup primer; use memarium-recall with this title to read it)_`;
  return head;
}
function renderSection(s) {
  if (s.all.length === 0) return "";
  const lines = [];
  s.all.forEach((e, i2) => {
    const shape = s.picks.get(i2);
    if (shape) lines.push(bullet(e, shape, s.bodies.get(i2)));
  });
  const hidden = s.all.length - lines.length;
  if (hidden > 0) lines.push(`- _\u2026and ${hidden} more (run \`/memarium-context\`)_`);
  return `## ${s.title}

${lines.join("\n")}
`;
}
function clip(text2, limit) {
  if (limit <= CLIPPED.length) return "";
  let cut = limit - CLIPPED.length;
  const code = text2.charCodeAt(cut - 1);
  if (code >= 55296 && code <= 56319) cut--;
  return text2.slice(0, cut) + CLIPPED;
}
function renderPrimer(project, entries, opts = {}) {
  const raw = opts.maxPerSection ?? MAX_PER_SECTION;
  const max = Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : MAX_PER_SECTION;
  const now2 = opts.now ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const compact = opts.compact === true;
  const head = `# Project memory: ${project}

> Auto-generated primer. The agent should treat this as already-known project context.
`;
  const make = (title, type, shape) => ({ title, all: eligible(entries, type, project, now2, opts.sessionTimes), shape, picks: /* @__PURE__ */ new Map(), bodies: /* @__PURE__ */ new Map() });
  const core = make("Core rules", "core", "summary");
  const facts = make("Project facts", "semantic", compact ? "title" : "summary");
  const procedures = make("Procedures & gotchas", "procedural", compact ? "title" : "summary");
  if (core.all.length + facts.all.length + procedures.all.length === 0) return "";
  if (opts.coreBody) {
    for (let i2 = 0; i2 < Math.min(max, core.all.length); i2++) {
      const body = opts.coreBody(core.all[i2]);
      if (body) core.bodies.set(i2, body);
    }
  }
  const render = () => {
    const titled = [facts, procedures].some((s) => [...s.picks.values()].includes("title"));
    return [head, ...[core, facts, procedures].map(renderSection).filter(Boolean), ...titled ? [`${TITLE_RECALL_HINT}
`] : []].join("\n");
  };
  const limit = opts.maxChars;
  if (limit === void 0 || !Number.isFinite(limit) || limit < 0) {
    for (const s of [core, facts, procedures]) {
      for (let i2 = 0; i2 < Math.min(max, s.all.length); i2++) s.picks.set(i2, s.bodies.has(i2) ? "body" : s.shape);
    }
    return render();
  }
  for (const s of [core, procedures, facts]) {
    for (let i2 = 0; i2 < Math.min(max, s.all.length); i2++) {
      const hasSummary = typeof s.all[i2].summary === "string" && s.all[i2].summary.trim() !== "";
      const shapes = s === core ? [...s.bodies.has(i2) ? ["body"] : [], ...hasSummary ? ["summary"] : [], "title-note"] : s.shape === "summary" ? ["summary", "title"] : ["title"];
      for (const shape of shapes) {
        s.picks.set(i2, shape);
        if (render().length <= limit) break;
        s.picks.delete(i2);
      }
    }
  }
  const out = render();
  return out.length > limit ? clip(out, Math.floor(limit)) : out;
}
var MAX_PER_SECTION, HOOK_PRIMER_MAX_CHARS, TENTATIVE_BELOW, TITLE_RECALL_HINT, CLIPPED;
var init_primer = __esm({
  "src/memory/primer.ts"() {
    "use strict";
    init_score();
    init_dates();
    init_evidence_time();
    MAX_PER_SECTION = 12;
    HOOK_PRIMER_MAX_CHARS = 8e3;
    TENTATIVE_BELOW = 0.5;
    TITLE_RECALL_HINT = "> Task touches a title above? Recall it by title (memarium:memarium-recall) first; never guess details from a title.";
    CLIPPED = "\n\u2026(primer truncated)\n";
  }
});

// src/memory/cold-pass.ts
function coldRestoreCommand(c3) {
  if (c3.source !== "local") return null;
  if (!isSafeMemoryId(c3.id)) return null;
  return `memory-unarchive '${c3.id}'`;
}
function sanitizeForDisplay(value) {
  let s = typeof value === "string" ? value : String(value);
  for (const re of ESCAPE_SEQUENCES) s = s.replace(re, "");
  s = s.replace(/[\x00-\x1f\x7f-\x9f]/g, " ");
  const collapsed = s.replace(/\s+/g, " ").trim();
  if (collapsed === "") return UNPRINTABLE;
  return collapsed.length > MAX_DISPLAY_LENGTH ? `${collapsed.slice(0, MAX_DISPLAY_LENGTH - 1)}\u2026` : collapsed;
}
function inertMemoryId(id) {
  const raw = sanitizeForDisplay(id);
  const redacted = raw.slice(0, MAX_DISPLAY_LENGTH).replace(/[^A-Za-z0-9._/-]/g, "?");
  return `'${redacted}'`;
}
function displayMemoryId(id) {
  return isSafeMemoryId(id) ? id : inertMemoryId(id);
}
function inScope(e, project) {
  if (e.scope === "global" || e.scope === "user") return true;
  if (project && e.scope === `project:${project}`) return true;
  return project === null;
}
function resolveColdOrigin(entries, sources) {
  const keyOf = /* @__PURE__ */ new Map();
  for (const [key, e] of Object.entries(entries)) {
    if (!e || typeof e !== "object") continue;
    keyOf.set(e, keyOf.has(e) ? null : key);
  }
  return (e) => {
    const key = keyOf.get(e);
    if (key == null) return "unknown";
    const src = sources[key];
    return src === "local" || src === "overlay" ? src : "unknown";
  };
}
function runColdPass({ entries, scored, query, sources }) {
  if (query.text.trim() === "") return [];
  const words = asciiQueryWords(query.text);
  const answersQuery = (s) => words.size === 0 || s.whyRecalled.includes("file\xD7") || s.whyRecalled.includes("commit\xD7") || matchesAnyAsciiWord(s.entry, words);
  const strongPrimary = scored.filter((s) => isContentHit(s) && s.score >= COLD_SCORE_FLOOR && answersQuery(s)).length;
  if (strongPrimary >= COLD_FLOOR) return [];
  const originOf = resolveColdOrigin(entries, sources);
  const candidates = Object.values(entries).filter((e) => isResurrectable(e) && inScope(e, query.project) && (!query.type || e.type === query.type));
  return scoreArchived(candidates, query).filter((s) => isContentHit(s) && s.score >= COLD_SCORE_FLOOR).slice(0, COLD_TOP_K).map((s) => {
    const source = originOf(s.entry);
    return {
      id: s.entry.id,
      title: s.entry.title,
      score: s.score,
      archivedReason: s.entry.archivedReason,
      source,
      originDevice: s.entry.originDevice ?? null,
      // Preserve trust so a restored-from-cold untrusted semantic (#23) is not
      // surfaced indistinguishably from a trusted fact. Same rule the primary
      // pass uses: anything not "trusted" is untrusted for surfacing.
      trust: s.entry.trust ?? "unknown",
      // The one vetted command for this hit (null unless local AND safely
      // shaped) — so a JSON consumer never has to build one from the raw id.
      restoreCommand: coldRestoreCommand({ id: s.entry.id, source })
    };
  });
}
function coldRestoreInstruction(c3) {
  if (c3.source === "local") {
    const cmd = coldRestoreCommand(c3);
    if (cmd) return `${cmd} to restore`;
    return `archived here under an unsafe id \u2014 restore manually (id ${inertMemoryId(c3.id)})`;
  }
  if (c3.source === "overlay") {
    const device = c3.originDevice ? sanitizeForDisplay(c3.originDevice) : "";
    const dev = device && device !== UNPRINTABLE ? `device ${device}` : "another device";
    return `archived on ${dev}; restore it there`;
  }
  return "origin unknown; restore it on the device that archived it";
}
function renderColdHints(coldStorage) {
  if (!coldStorage.length) return [];
  const lines = [`
\u2744\uFE0F ${coldStorage.length} archived also matched:`];
  for (const c3 of coldStorage) {
    const flag = c3.trust !== "trusted" ? " (untrusted)" : "";
    const reason = sanitizeForDisplay(c3.archivedReason);
    const title = sanitizeForDisplay(c3.title);
    lines.push(`  ${displayMemoryId(c3.id)}  (${reason})  \u2014 ${title}${flag}  \u2014 ${coldRestoreInstruction(c3)}`);
  }
  return lines;
}
function renderColdNextStep(coldStorage) {
  if (!coldStorage.length) return "";
  const head = "No ACTIVE memory matched, but archived entries did \u2014 see coldStorage";
  const local = coldStorage.filter((c3) => c3.source === "local");
  if (local.length > 0 && !local.every((c3) => isSafeMemoryId(c3.id))) {
    return `${head} \u2014 restore each hit from its own cold-storage hint. At least one archived id is unsafe to use in a command, so restore that one by hand.`;
  }
  if (local.length === coldStorage.length) return `${head} (memory-unarchive '<id>' to restore).`;
  if (local.length > 0) {
    return `${head}; each hit carries its own restore path (local hits: memory-unarchive '<id>'; the rest: restore on their origin device).`;
  }
  const overlay = coldStorage.filter((c3) => c3.source === "overlay");
  if (overlay.length === coldStorage.length) {
    const devices = new Set(overlay.map((c3) => c3.originDevice ? c3.originDevice : null));
    const only = devices.size === 1 ? [...devices][0] : null;
    const device = only !== null ? sanitizeForDisplay(only) : "";
    const tail = device && device !== UNPRINTABLE ? `archived on device ${device}; restore it there` : "each is archived on another device; restore it there";
    return `${head} \u2014 ${tail} (memory-unarchive is local-only).`;
  }
  return `${head} \u2014 restore each on the device that archived it (memory-unarchive is local-only).`;
}
var MAX_DISPLAY_LENGTH, UNPRINTABLE, ESCAPE_SEQUENCES, CONTENT_HIT_MARKERS, isContentHitReason, isContentHit, COLD_FLOOR, COLD_TOP_K, COLD_SCORE_FLOOR, NON_RESURRECTABLE_REASONS, isResurrectable;
var init_cold_pass = __esm({
  "src/memory/cold-pass.ts"() {
    "use strict";
    init_score();
    init_gate();
    MAX_DISPLAY_LENGTH = 120;
    UNPRINTABLE = "(unprintable)";
    ESCAPE_SEQUENCES = [
      /\x1b\][\s\S]*?(?:\x07|\x1b\\|$)/g,
      // OSC (window title, hyperlink) … BEL/ST
      /\x1b[P^_X][\s\S]*?(?:\x1b\\|$)/g,
      // DCS / PM / APC / SOS … ST
      /\x1b\[[0-9;:<=>?]*[ -/]*[@-~]/g,
      // CSI — colour, cursor move, erase
      /\x1b[ -/]*[0-~]/g,
      // any other ESC-introduced sequence
      /\x1b/g
      // a lone trailing ESC
    ];
    CONTENT_HIT_MARKERS = ["keyword", "file", "commit"];
    isContentHitReason = (whyRecalled) => CONTENT_HIT_MARKERS.some((m) => whyRecalled.includes(m));
    isContentHit = (s) => isContentHitReason(s.whyRecalled);
    COLD_FLOOR = 3;
    COLD_TOP_K = 3;
    COLD_SCORE_FLOOR = 2;
    NON_RESURRECTABLE_REASONS = /* @__PURE__ */ new Set(["superseded-cleanup"]);
    isResurrectable = (e) => !NON_RESURRECTABLE_REASONS.has(e.archivedReason ?? "");
  }
});

// src/commands/memory-query.ts
var memory_query_exports = {};
__export(memory_query_exports, {
  memoryDedupCheckCmd: () => memoryDedupCheckCmd,
  memoryQueryCmd: () => memoryQueryCmd
});
function isType(s) {
  const ok = ["core", "semantic", "episodic", "procedural"];
  return s && ok.includes(s) ? s : null;
}
async function memoryDedupCheckCmd(opts) {
  const cfg = readPluginConfig();
  const project = opts.project?.trim() || resolveProjectFromCwd(opts.cwd ?? process.cwd(), cfg.repoPath);
  const view2 = resolveMemoryView(cfg.repoPath);
  const query = (opts.q ?? "").trim();
  const type = isType(opts.type);
  const shared = (s) => Number(/keyword×(\d+)/.exec(s.whyRecalled)?.[1] ?? 0);
  const candidates = scoreMemories(Object.values(view2.entries), { project, text: query, type, now: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }).filter((s) => shared(s) > 0 && (type === "episodic" || s.entry.type !== "episodic") && (project !== null || s.entry.scope === "global" || s.entry.scope === "user")).sort((a, b2) => shared(b2) - shared(a) || b2.score - a.score).slice(0, DEDUP_TOP_N).map(({ entry: e }) => ({ id: e.id, type: e.type, title: e.title, summary: e.summary, status: e.status, path: resolveEntryAbsPath(view2, e.id) }));
  const note = !query ? "pass --q with the new item's title and summary" : project === null ? "the cwd is not a synced project, so only global/user entries were compared; pass --project <slug>" : void 0;
  const result = { project, query, candidates, decide: DEDUP_DECIDE, ...note ? { note } : {} };
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  return result;
}
async function memoryQueryCmd(opts) {
  const cfg = readPluginConfig();
  const cwd = opts.cwd ?? process.cwd();
  const project = opts.project?.trim() || resolveProjectFromCwd(cwd, cfg.repoPath);
  const view2 = resolveMemoryView(cfg.repoPath);
  const entries = Object.values(view2.entries);
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const usage = loadUsage(cfg.repoPath);
  overlayUsage(entries, usage);
  const sessionTimes = loadSessionTimes(cfg.repoPath);
  const scoreQuery = {
    project,
    text: opts.q ?? "",
    type: isType(opts.type),
    now: now2,
    sessionTimes
  };
  const scored = scoreMemories(entries, scoreQuery);
  const byType = (t2) => scored.filter((s) => s.entry.type === t2);
  let primer = "";
  if (project) {
    primer = renderPrimer(project, entries, { sessionTimes });
  }
  const conflicts2 = entries.filter((e) => !isArchived(e) && (e.status === "superseded" || e.supersedes !== null || e.validTo !== null)).map((e) => ({
    entry: e,
    score: 0,
    whyRecalled: e.status === "superseded" ? "superseded" : e.supersedes !== null ? "supersedes-other" : "time-bounded"
  }));
  const semanticAll = byType("semantic");
  const isTrusted = (s) => (s.entry.trust ?? "unknown") === "trusted";
  const cwdUnresolved = project === null;
  const coldStorage = cwdUnresolved ? [] : runColdPass({
    entries: view2.entries,
    scored,
    query: scoreQuery,
    sources: view2.sources
  });
  const payload = {
    project,
    primer,
    core: byType("core"),
    procedures: byType("procedural"),
    semantic: semanticAll.filter(isTrusted),
    untrustedSemantic: semanticAll.filter((s) => !isTrusted(s)),
    episodes: byType("episodic"),
    conflicts: conflicts2,
    coldStorage,
    meta: { total: scored.length, project }
  };
  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
  for (const line3 of renderColdHints(coldStorage)) console.error(line3);
  if ((opts.q ?? "").trim() !== "") {
    try {
      const bumpIds = usedIds(
        scored.filter((s) => Number.isFinite(s.score) && isContentHit(s)).map((s) => ({
          id: s.entry.id,
          whyRecalled: s.whyRecalled,
          title: s.entry.title,
          summary: s.entry.summary,
          entities: s.entry.entities
        })),
        opts.q ?? "",
        BUMP_TOP_N
      );
      bumpUsage(cfg.repoPath, bumpIds, now2);
    } catch {
    }
  }
  return payload;
}
var DEDUP_TOP_N, DEDUP_DECIDE, BUMP_TOP_N;
var init_memory_query = __esm({
  "src/commands/memory-query.ts"() {
    "use strict";
    init_plugin_config();
    init_evidence_time();
    init_project_resolve();
    init_source_resolver();
    init_score();
    init_usage_store();
    init_primer();
    init_cold_pass();
    DEDUP_TOP_N = 5;
    DEDUP_DECIDE = "Pick one for the item you are about to write. store: none of these says it; write it under a new id. update: one says the same thing with a value that changed; rewrite that entry under its id. merge: it adds to one of these; write the combined entry under that id. update and merge keep the entry's sourceSessions and add the session that shows the change. skip: one already covers it; write nothing (facts only, never an episodic). A core/procedural/pinned entry changes only through memory-propose.";
    BUMP_TOP_N = 5;
  }
});

// src/memory/body.ts
import { lstatSync as lstatSync2, readFileSync as readFileSync15 } from "node:fs";
import { join as join19, resolve as resolve5, sep as sep4 } from "node:path";
function readEntryBody(root, entry) {
  try {
    const memRoot = resolve5(join19(root, "memory"));
    const abs = resolve5(join19(root, canonicalMemoryPath(entry)));
    if (!abs.startsWith(memRoot + sep4)) return null;
    assertNoSymlinkedComponent(root, abs, "memory body");
    const st = lstatSync2(abs);
    if (!st.isFile() || st.size > MAX_BODY_FILE_BYTES) return null;
    const md = readFileSync15(abs, "utf8").replace(/\r\n/g, "\n");
    const fm = md.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!fm) return null;
    const id = (fm[1].match(/^id:[ \t]*(.*)$/m)?.[1] ?? "").trim();
    if (id !== entry.id) return null;
    const afterFm = md.slice(fm[0].length);
    if (!/^\n*# [^\n]*/.test(afterFm)) return null;
    const body = afterFm.replace(/^\n*# [^\n]*\n*/, "").replace(/\n+$/, "");
    return body.trim() === "" ? null : body;
  } catch {
    return null;
  }
}
function bodyLoader(view2) {
  const keyOf = /* @__PURE__ */ new Map();
  for (const [key, e] of Object.entries(view2.entries)) {
    if (!e || typeof e !== "object") continue;
    keyOf.set(e, keyOf.has(e) ? null : key);
  }
  return (entry) => {
    const key = keyOf.get(entry);
    if (key == null || key !== entry.id) return null;
    const source = view2.sources[key];
    const root = source === "local" ? view2.roots.local : source === "overlay" ? view2.roots.overlay : null;
    return root ? readEntryBody(root, entry) : null;
  };
}
var MAX_BODY_FILE_BYTES;
var init_body = __esm({
  "src/memory/body.ts"() {
    "use strict";
    init_path_guard();
    init_gate();
    MAX_BODY_FILE_BYTES = 64 * 1024;
  }
});

// src/commands/memory-primer.ts
var memory_primer_exports = {};
__export(memory_primer_exports, {
  memoryPrimerCmd: () => memoryPrimerCmd
});
async function memoryPrimerCmd(opts) {
  try {
    const cfg = readPluginConfig();
    const cwd = opts.cwd ?? process.cwd();
    const project = resolveProjectFromCwd(cwd, cfg.repoPath);
    if (!project) return;
    const view2 = resolveMemoryView(cfg.repoPath);
    const primer = renderPrimer(project, Object.values(view2.entries), {
      compact: true,
      maxChars: HOOK_PRIMER_MAX_CHARS,
      coreBody: bodyLoader(view2),
      sessionTimes: loadSessionTimes(cfg.repoPath)
    });
    if (primer.trim()) process.stdout.write(primer);
  } catch {
  }
}
var init_memory_primer = __esm({
  "src/commands/memory-primer.ts"() {
    "use strict";
    init_plugin_config();
    init_evidence_time();
    init_project_resolve();
    init_source_resolver();
    init_primer();
    init_body();
  }
});

// src/commands/retro-evidence.ts
function scanShell(source) {
  let i2 = 0;
  let before = "start";
  let command = { words: [], redirects: [], before, after: "end" };
  const commands = [];
  const here = [];
  const finish = (after) => {
    if (command.words.length || command.redirects.length) {
      command.after = after;
      commands.push(command);
    }
    before = after;
    command = { words: [], redirects: [], before, after: "end" };
  };
  function substitution() {
    const start = i2;
    if (source[i2] === "`") {
      i2++;
      while (i2 < source.length && source[i2] !== "`") {
        if (source[i2] === "\\") i2++;
        i2++;
      }
      if (i2 === source.length) return null;
      return source.slice(start, ++i2);
    }
    i2 += 2;
    let depth = 1;
    let quote = "";
    while (i2 < source.length) {
      const c3 = source[i2++];
      if (c3 === "\\") {
        i2++;
        continue;
      }
      if (quote) {
        if (c3 === quote) quote = "";
        continue;
      }
      if (c3 === "'" || c3 === '"') {
        quote = c3;
        continue;
      }
      if (c3 === "(") depth++;
      if (c3 === ")" && --depth === 0) return source.slice(start, i2);
    }
    return null;
  }
  function word() {
    let value = "", quote = "", quoted = false, dynamic = false, variable = false, started = false;
    while (i2 < source.length) {
      const c3 = source[i2];
      if (!quote && /[\s;|&<>(){}]/.test(c3)) break;
      if (c3 === "\\" && quote !== "'") {
        started = true;
        if (i2 + 1 >= source.length) return null;
        const next = source[i2 + 1];
        if (next !== "\n") value += quote === '"' && !/[$`"\\]/.test(next) ? "\\" + next : next;
        i2 += 2;
        continue;
      }
      if ((c3 === "'" || c3 === '"') && (!quote || quote === c3)) {
        quote = quote ? "" : c3;
        quoted = true;
        started = true;
        i2++;
        continue;
      }
      if (quote !== "'" && (c3 === "`" || source.startsWith("$(", i2))) {
        const part = substitution();
        if (part === null) return null;
        value += part;
        dynamic = true;
        started = true;
        continue;
      }
      if (c3 === "$" && quote !== "'") variable = true;
      value += c3;
      started = true;
      i2++;
    }
    return quote || !started ? null : { value, dynamic, quoted, variable };
  }
  while (i2 < source.length) {
    const c3 = source[i2];
    if (c3 === " " || c3 === "	" || c3 === "\r") {
      i2++;
      continue;
    }
    if (c3 === "\\" && source[i2 + 1] === "\n") {
      i2 += 2;
      continue;
    }
    if (c3 === "#") {
      while (i2 < source.length && source[i2] !== "\n") i2++;
      continue;
    }
    if (c3 === "\n") {
      const continued = ["&&", "||", "|", "|&"].includes(before) && command.words.length === 0;
      if (!continued) finish(";");
      i2++;
      for (const redirect of here.splice(0)) {
        const lines = [];
        let closed = false;
        while (i2 < source.length) {
          const end = source.indexOf("\n", i2);
          const line3 = source.slice(i2, end < 0 ? source.length : end);
          i2 = end < 0 ? source.length : end + 1;
          const normalized = redirect.op === "<<-" ? line3.replace(/^\t+/, "") : line3;
          if (normalized === redirect.target.value) {
            closed = true;
            break;
          }
          lines.push(normalized);
        }
        if (!closed) return null;
        redirect.body = lines.join("\n");
      }
      continue;
    }
    if (/[(){}]/.test(c3)) return null;
    if (c3 === ";" || c3 === "&" || c3 === "|") {
      const op = ["&&", "||", "|&"].includes(source.slice(i2, i2 + 2)) ? source.slice(i2, i2 + 2) : c3;
      if (op === ";" && source[i2 + 1] === ";") return null;
      finish(op);
      i2 += op.length;
      continue;
    }
    const redir = source.slice(i2).match(/^(\d*)(<<-|<<|>>|>&|<&|>|<)/);
    if (redir) {
      i2 += redir[0].length;
      while (source[i2] === " " || source[i2] === "	") i2++;
      const target = word();
      if (!target) return null;
      const r2 = { op: redir[2], target, ...redir[1] ? { fd: Number(redir[1]) } : {} };
      command.redirects.push(r2);
      if (r2.op.startsWith("<<")) here.push(r2);
      continue;
    }
    const w = word();
    if (!w) return null;
    command.words.push(w);
  }
  if (here.length) return null;
  finish("end");
  return commands;
}
function executable(command) {
  const words = [...command.words];
  while (words[0] && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[0].value)) words.shift();
  return words;
}
function gitCommit(args) {
  let i2 = 0;
  const valued = /* @__PURE__ */ new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env"]);
  const flags = /* @__PURE__ */ new Set(["--no-pager", "--paginate", "-p", "--literal-pathspecs", "--no-optional-locks"]);
  while (args[i2]?.startsWith("-")) {
    const a = args[i2++];
    if (valued.has(a)) {
      if (!args[i2]) return false;
      i2++;
    } else if (!flags.has(a) && !/^--(?:git-dir|work-tree|namespace|config-env)=/.test(a)) return false;
  }
  if (args[i2++] !== "commit") return false;
  const values = /* @__PURE__ */ new Set(["-m", "--message", "-F", "--file", "-C", "-c", "--reuse-message", "--reedit-message", "--author", "--date", "--template", "-t", "--trailer", "--pathspec-from-file"]);
  for (; i2 < args.length; i2++) {
    const a = args[i2];
    if (a === "--") break;
    if (["--dry-run", "--help", "-h"].includes(a)) return false;
    if (values.has(a) || /^-[a-z]*m$/.test(a)) i2++;
  }
  return true;
}
function sedEdit(args) {
  let inPlace = false, expression = false, files = false;
  for (let i2 = 0; i2 < args.length; i2++) {
    const a = args[i2];
    if (a === "--") {
      files ||= i2 + 1 < args.length;
      break;
    }
    if (a === "--help" || a === "--version") return false;
    if (a === "-i" || a.startsWith("-i") || a === "--in-place" || a.startsWith("--in-place=")) {
      inPlace = true;
      if (a === "-i" && args[i2 + 1] === "") i2++;
    } else if (["-e", "--expression", "-f", "--file"].includes(a)) {
      expression = true;
      i2++;
    } else if (/^(?:-e.|-f.|--expression=|--file=)/.test(a)) expression = true;
    else if (a.startsWith("-")) {
      if (!["-n", "-E", "-r", "-s", "-u"].includes(a)) return false;
    } else if (!expression) expression = true;
    else files = true;
  }
  return inPlace && expression && files;
}
function pythonWrites(source) {
  let code = "";
  const literals = /* @__PURE__ */ new Map();
  for (let i2 = 0; i2 < source.length; ) {
    const c3 = source[i2];
    if (c3 === "#") {
      while (i2 < source.length && source[i2] !== "\n") i2++;
      continue;
    }
    if (c3 !== "'" && c3 !== '"') {
      code += c3;
      i2++;
      continue;
    }
    const delimiter = source.startsWith(c3.repeat(3), i2) ? c3.repeat(3) : c3;
    i2 += delimiter.length;
    let value = "", closed = false;
    while (i2 < source.length) {
      if (source.startsWith(delimiter, i2)) {
        i2 += delimiter.length;
        closed = true;
        break;
      }
      if (source[i2] === "\\" && i2 + 1 < source.length) {
        value += source.slice(i2, i2 + 2);
        i2 += 2;
      } else value += source[i2++];
    }
    if (!closed) return false;
    const key = `${literals.size}`;
    literals.set(key, value);
    code += key + "\n".repeat(value.split("\n").length - 1);
  }
  let skippedIndent = null;
  code = code.split("\n").map((line3) => {
    if (!line3.trim()) return "";
    const indent = line3.match(/^\s*/)?.[0].length ?? 0;
    if (skippedIndent !== null && indent > skippedIndent) return "";
    skippedIndent = null;
    if (/^\s*(?:(?:async\s+)?def|class|if|elif|else|while|try|except|finally|match|case)\b/.test(line3)) {
      skippedIndent = indent;
      return "";
    }
    return /\blambda\b/.test(line3) ? "" : line3;
  }).join("\n");
  if (/\.\s*(?:write_text|write_bytes)\s*\(/.test(code)) return true;
  for (const match of code.matchAll(/\bopen\s*\(/g)) {
    const start = match.index + match[0].length;
    let depth = 1, arg = "";
    const args = [];
    for (let i2 = start; i2 < code.length && i2 - start < 8192; i2++) {
      const c3 = code[i2];
      if (c3 === "(") depth++;
      if (c3 === ")") depth--;
      if (depth === 0) {
        args.push(arg.trim());
        break;
      }
      if (c3 === "," && depth === 1) {
        args.push(arg.trim());
        arg = "";
      } else arg += c3;
    }
    const named = args.find((a) => /^mode\s*=/.test(a))?.replace(/^mode\s*=\s*/, "");
    let previous = match.index - 1;
    while (previous >= 0 && /\s/.test(code[previous])) previous--;
    const method = code[previous] === ".";
    const mode = literals.get(named ?? args[method ? 0 : 1] ?? "");
    if (mode && /^[rwax](?:[bt]?\+?|\+[bt]?)$/.test(mode) && (mode[0] !== "r" || mode.includes("+"))) return true;
  }
  return false;
}
function commandEvidence(command) {
  const words = executable(command);
  if (!words.length || words[0].dynamic) return NONE();
  const values = words.map((w) => w.value);
  const name = base(values[0]);
  const args = values.slice(1);
  const noOutput = /^(?:\/dev\/(?:null|stdout|stderr|fd\/\d+)|\/proc\/self\/fd\/\d+)$/;
  if (["git", "sed"].includes(name) && words.some((w) => w.dynamic)) return NONE();
  if (name === "git") return { mutation: gitCommit(args), retro: [] };
  if (name === "cat") return { mutation: command.redirects.some((r2) => [">", ">>"].includes(r2.op) && (r2.fd === void 0 || r2.fd === 1) && !r2.target.dynamic && !noOutput.test(r2.target.value)), retro: [] };
  if (name === "sed") return { mutation: sedEdit(args), retro: [] };
  if (/^python(?:3(?:\.\d+)?)?$/.test(name)) {
    let program2;
    let i2 = 1;
    while (["-u", "-B", "-I", "-E", "-s", "-S"].includes(values[i2] ?? "")) i2++;
    if (values[i2] === "-c" && !words[i2 + 1]?.dynamic) program2 = values[i2 + 1];
    else if (i2 === values.length || values[i2] === "-") {
      const input = command.redirects.filter((r2) => r2.op.startsWith("<<") && (r2.fd === void 0 || r2.fd === 0)).at(-1);
      if (input?.target.quoted || !/[$`]/.test(input?.body ?? "")) program2 = input?.body;
    }
    return { mutation: program2 !== void 0 && pythonWrites(program2), retro: [] };
  }
  let executableIndex = name === "node" || name === "nodejs" ? 1 : 0;
  while (executableIndex && ["--no-warnings", "--enable-source-maps", "--"].includes(values[executableIndex] ?? "")) executableIndex++;
  const plugin = values[executableIndex] ?? "";
  const pluginName = base(plugin);
  if (["memarium-plugin.js", "memarium-plugin"].includes(pluginName) || ["$VBP", "${VBP}"].includes(plugin) && words[executableIndex]?.variable) {
    const kind = values[executableIndex + 1];
    if ((kind === "memory-write" || kind === "memory-propose") && !values.slice(executableIndex + 2).some((a) => a === "--help" || a === "-h")) {
      return { mutation: false, retro: [kind] };
    }
  }
  return NONE();
}
function setupOnly(values) {
  if (values[0] !== "set" || values.length === 1) return false;
  for (let i2 = 1; i2 < values.length; i2++) {
    const option = values[i2];
    if (/^[-+][eufx]+$/.test(option)) continue;
    if (!/^[-+][eufx]*o$/.test(option) || !["pipefail", "errexit", "nounset", "xtrace", "noglob"].includes(values[++i2] ?? "")) return false;
  }
  return true;
}
function analyzeBash(source, successful2) {
  if (source.length > 128 * 1024) return NONE();
  const commands = scanShell(source);
  if (!commands || commands.length > 512) return NONE();
  if (commands.some((c3) => {
    const values = executable(c3).map((w) => w.value);
    return CONTROL.has(values[0] ?? "") || values[0] === "set" && !setupOnly(values);
  })) return NONE();
  const detached = /* @__PURE__ */ new Set();
  for (let i2 = 0; i2 < commands.length; i2++) {
    if (commands[i2].after !== "&") continue;
    for (let j2 = i2; j2 >= 0; j2--) {
      detached.add(j2);
      if (!["&&", "||", "|", "|&"].includes(commands[j2].before)) break;
    }
  }
  let finalAndStart = commands.length - 1;
  while (finalAndStart > 0 && commands[finalAndStart].before === "&&") finalAndStart--;
  const finalForeground = ["end", ";"].includes(commands.at(-1)?.after ?? "");
  const result = NONE();
  let firstOperation = true, exited = false;
  for (let i2 = 0; i2 < commands.length; i2++) {
    const command = commands[i2];
    const values = executable(command).map((w) => w.value);
    if (!values.length || setupOnly(values)) continue;
    if (exited) break;
    if (["exit", "return", "exec"].includes(values[0])) {
      exited = true;
      continue;
    }
    const piped = detached.has(i2) || ["|", "|&"].includes(command.before) || ["|", "|&"].includes(command.after);
    const finalAnd = command.before === "&&" && successful2 && finalForeground && i2 > finalAndStart;
    const reachable = !piped && command.before !== "||" && (command.before !== "&&" || finalAnd) && (successful2 || firstOperation);
    if (reachable) {
      const evidence = commandEvidence(command);
      result.mutation ||= evidence.mutation;
      for (const kind of evidence.retro) if (!result.retro.includes(kind)) result.retro.push(kind);
    }
    firstOperation = false;
  }
  return result;
}
var NONE, CONTROL, base;
var init_retro_evidence = __esm({
  "src/commands/retro-evidence.ts"() {
    "use strict";
    NONE = () => ({ mutation: false, retro: [] });
    CONTROL = /* @__PURE__ */ new Set(["if", "then", "else", "elif", "fi", "for", "while", "until", "do", "done", "case", "esac", "function", "select", "eval", "source", ".", "trap"]);
    base = (s) => s.replace(/\\/g, "/").split("/").pop() ?? s;
  }
});

// src/commands/retro-gate.ts
var retro_gate_exports = {};
__export(retro_gate_exports, {
  RETRO_REASON: () => RETRO_REASON,
  decideRetroGate: () => decideRetroGate,
  retroGateCmd: () => retroGateCmd,
  retroPromptedEarlier: () => retroPromptedEarlier
});
import { readFileSync as readFileSync16, existsSync as existsSync16, openSync as openSync2, fstatSync, readSync, closeSync as closeSync2 } from "node:fs";
function minCalls(env2) {
  const raw = env2.MEMARIUM_RETRO_MIN_CALLS?.trim();
  return raw && /^\d+$/.test(raw) ? Number(raw) : DEFAULT_MIN_CALLS;
}
function contentText(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((b2) => record(b2).text).filter((s) => typeof s === "string").join("\n");
  return "";
}
function outputText(result) {
  return typeof result.meta.stdout === "string" ? result.meta.stdout : contentText(result.content);
}
function exitCode(result) {
  for (const key of ["exitCode", "exit_code", "returnCode", "return_code"]) {
    const value = result.meta[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  return void 0;
}
function successful(result) {
  return !result.error && !result.meta.interrupted && !result.meta.error && result.meta.success !== false && !["failed", "error", "cancelled", "canceled"].includes(typeof result.meta.status === "string" ? result.meta.status.toLowerCase() : "") && (exitCode(result) ?? 0) === 0;
}
function launchOnly(call, result) {
  const terminalState = ["completed", "failed", "cancelled", "canceled"].includes(typeof result.meta.status === "string" ? result.meta.status.toLowerCase() : "");
  if (result.meta.backgroundTaskId) return !terminalState;
  return Boolean(call.input.run_in_background) && !terminalState && exitCode(result) === void 0;
}
function declined(result) {
  if (result.meta.denied === true || result.meta.permissionDenied === true) return true;
  if (!result.error && !result.meta.interrupted) return false;
  const text2 = [outputText(result), contentText(result.content), result.meta.stderr, result.meta.message].filter((s) => typeof s === "string").join("\n");
  return /user (?:denied|declined|rejected|cancelled|canceled)|user doesn't want to proceed|tool use was rejected|request interrupted by user/i.test(text2);
}
function captureReceipt(result, kinds) {
  let report;
  try {
    report = record(JSON.parse(outputText(result)));
  } catch {
    return false;
  }
  const strings = (v) => Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string" && s.length > 0);
  if (!strings(report.paths)) return false;
  if (kinds.includes("memory-write") && Number.isSafeInteger(report.written) && Number(report.written) > 0 && Number.isSafeInteger(report.superseded) && Number(report.superseded) >= 0) return true;
  return kinds.includes("memory-propose") && Number.isSafeInteger(report.proposed) && Number(report.proposed) > 0 && strings(report.targetKeys) && strings(report.proposedEntryIds);
}
function committed(result) {
  const commit = record(record(result.meta.gitOperation).commit);
  return commit.kind === "committed" && typeof commit.sha === "string" && /^[a-f0-9]{40,64}$/i.test(commit.sha);
}
function decideRetroGate(evt, rows, env2 = {}, promptedEarlier = () => false) {
  if (evt.stop_hook_active || env2.MEMARIUM_RETRO_HOOK === "0") return { block: false };
  let lastUser = -1;
  rows.forEach((row, i2) => {
    if (row.isMeta || row.isCompactSummary) return;
    const msg = row.message ?? row;
    if (msg.role !== "user") return;
    const c3 = msg.content;
    const toolResultOnly = Array.isArray(c3) && c3.length > 0 && c3.every((b2) => record(b2).type === "tool_result");
    if (!toolResultOnly) lastUser = i2;
  });
  const calls = /* @__PURE__ */ new Map();
  const results = /* @__PURE__ */ new Map();
  const modelCalls = /* @__PURE__ */ new Set();
  for (const row of rows.slice(lastUser + 1)) {
    if (row.isMeta) continue;
    const msg = row.message ?? row;
    if (msg.role === "assistant" && typeof row.message?.id === "string") modelCalls.add(row.message.id);
    if (!Array.isArray(msg.content)) continue;
    const blocks = msg.content.map(record);
    const resultBlocks = blocks.filter((b2) => b2.type === "tool_result");
    for (const b2 of blocks) {
      if (msg.role === "assistant" && b2.type === "tool_use" && typeof b2.id === "string" && typeof b2.name === "string") {
        calls.set(b2.id, { name: b2.name, input: record(b2.input) });
      }
      if (msg.role === "user" && b2.type === "tool_result" && typeof b2.tool_use_id === "string") {
        results.set(b2.tool_use_id, { error: b2.is_error === true, content: b2.content, meta: resultBlocks.length === 1 ? record(row.toolUseResult) : {} });
      }
    }
  }
  let mutation = false, alreadyPrompted = false, captured = false, captureDeclined = false;
  for (const [id, call] of calls) {
    const result = results.get(id);
    if (!result) continue;
    const isRetro = call.name === "Skill" && call.input.skill === RETRO_SKILL;
    const command = typeof call.input.command === "string" ? call.input.command : "";
    const intent = call.name === "Bash" ? analyzeBash(command, true) : { mutation: false, retro: [] };
    const captureIntent = isRetro || intent.retro.length > 0;
    if (declined(result) || captureIntent && result.meta.interrupted) {
      if (captureIntent) captureDeclined = true;
      continue;
    }
    if (launchOnly(call, result)) continue;
    const ok = successful(result);
    const bash = call.name === "Bash" && !ok ? analyzeBash(command, false) : intent;
    if (MUTATION_TOOLS.has(call.name) && ok) mutation = true;
    if (isRetro && ok) alreadyPrompted = true;
    if (call.name === "Bash") {
      mutation ||= committed(result) || bash.mutation;
      captured ||= captureReceipt(result, bash.retro);
    }
  }
  if (!mutation || alreadyPrompted || captured || captureDeclined) return { block: false };
  return modelCalls.size >= minCalls(env2) || !promptedEarlier() ? { block: true, reason: RETRO_REASON } : { block: false };
}
function retroPromptedEarlier(path) {
  const buf = readFileSync16(path);
  return PRIOR_PROMPT.some((marker) => {
    for (let i2 = buf.indexOf(marker); i2 >= 0; i2 = buf.indexOf(marker, i2 + 1)) {
      const end = buf.indexOf(10, i2);
      if (/This turn may have changed files\..*memarium:memarium-retro/.test(buf.toString("utf8", buf.lastIndexOf(10, i2) + 1, end < 0 ? buf.length : end))) return true;
    }
    return false;
  });
}
function readTailLines(path, cap) {
  const fd = openSync2(path, "r");
  try {
    const size = fstatSync(fd).size;
    const start = size > cap ? size - cap : 0;
    const len = size - start;
    if (len <= 0) return [];
    const buf = Buffer.allocUnsafe(len);
    readSync(fd, buf, 0, len, start);
    const lines = buf.toString("utf8").split("\n");
    if (start > 0) lines.shift();
    return lines.filter(Boolean);
  } finally {
    closeSync2(fd);
  }
}
async function retroGateCmd() {
  try {
    if (process.stdin.isTTY) return;
    let raw = "";
    try {
      raw = readFileSync16(0, "utf8");
    } catch {
      return;
    }
    const evt = raw.trim() ? JSON.parse(raw) : {};
    if (evt.stop_hook_active) return;
    const tp = evt.transcript_path;
    if (!tp || !existsSync16(tp)) return;
    const rows = readTailLines(tp, 1024 * 1024).map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    }).filter((x2) => x2 !== null);
    const decision = decideRetroGate(evt, rows, process.env, () => retroPromptedEarlier(tp));
    if (decision.block) {
      process.stdout.write(JSON.stringify({ decision: "block", reason: decision.reason }) + "\n");
    }
  } catch {
  }
}
var record, RETRO_REASON, DEFAULT_MIN_CALLS, MUTATION_TOOLS, RETRO_SKILL, PRIOR_PROMPT;
var init_retro_gate = __esm({
  "src/commands/retro-gate.ts"() {
    "use strict";
    init_retro_evidence();
    record = (v) => v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
    RETRO_REASON = `This turn may have changed files. Before you stop, check whether it produced ONE reusable insight: invoke the Skill tool with skill: "memarium:memarium-retro" and follow its fact-hygiene and dedup steps. Never manufacture a memory for this hook. Close with one short sentence in the user's language: what you saved or proposed, or that nothing new was saved. Respect any user refusal of recall/capture and do not retry a denied operation. Proposals still require human approval.`;
    DEFAULT_MIN_CALLS = 10;
    MUTATION_TOOLS = /* @__PURE__ */ new Set(["Edit", "Write", "NotebookEdit", "MultiEdit"]);
    RETRO_SKILL = "memarium:memarium-retro";
    PRIOR_PROMPT = ['"hookEvent":"Stop"', '"subtype":"stop_hook_summary"', '"content":"Stop hook feedback:'];
  }
});

// src/entity/render.ts
function arr2(xs) {
  return JSON.stringify(xs ?? []);
}
function nullable2(v) {
  return v == null ? "null" : v;
}
function req2(v, fallback) {
  return v == null || v === "" ? fallback : String(v);
}
function line(key, value) {
  return `${key}: ${neutralizeControlChars(value)}`;
}
function normalizeEntityPageForWrite(entry) {
  const e = entry;
  for (const k2 of ENTITY_SCALAR_FIELDS) {
    const v = e[k2];
    if (typeof v === "string") e[k2] = neutralizeControlChars(v);
  }
  for (const k2 of ENTITY_ARRAY_FIELDS) {
    const v = e[k2];
    if (Array.isArray(v)) e[k2] = v.map((x2) => typeof x2 === "string" ? neutralizeControlChars(x2) : x2);
  }
  return entry;
}
function renderEntityMarkdown(entry, body) {
  const fm = [
    "---",
    line("id", String(entry.id)),
    line("kind", String(entry.kind)),
    line("scope", String(entry.scope)),
    line("project", nullable2(entry.project)),
    line("title", String(entry.title ?? "")),
    line("aliases", arr2(entry.aliases)),
    line("sourceMemoryIds", arr2(entry.sourceMemoryIds)),
    line("sourceSessions", arr2(entry.sourceSessions)),
    line("sourceFiles", arr2(entry.sourceFiles)),
    line("relatedEntities", arr2(entry.relatedEntities)),
    line("createdAt", req2(entry.createdAt, "")),
    line("updatedAt", req2(entry.updatedAt, "")),
    "---"
  ].join("\n");
  const trimmedBody = body.replace(/^\n+/, "").replace(/\n+$/, "");
  return `${fm}

# ${neutralizeControlChars(String(entry.title ?? ""))}

${trimmedBody}
`;
}
var ENTITY_SCALAR_FIELDS, ENTITY_ARRAY_FIELDS;
var init_render2 = __esm({
  "src/entity/render.ts"() {
    "use strict";
    init_gate();
    ENTITY_SCALAR_FIELDS = ["id", "kind", "scope", "project", "title", "createdAt", "updatedAt"];
    ENTITY_ARRAY_FIELDS = ["aliases", "sourceMemoryIds", "sourceSessions", "sourceFiles", "relatedEntities"];
  }
});

// src/commands/entity-write.ts
var entity_write_exports = {};
__export(entity_write_exports, {
  entityWriteCmd: () => entityWriteCmd
});
import { existsSync as existsSync17, mkdirSync as mkdirSync10, readFileSync as readFileSync17, realpathSync, writeFileSync as writeFileSync10 } from "node:fs";
import { dirname as dirname6, join as join20, resolve as resolve6, sep as sep5 } from "node:path";
function entityPath(e) {
  const scopeDir = e.project ?? "_global";
  const slug = e.id.split("/").pop() ?? e.id;
  return `memory/entities/${scopeDir}/${slug}.md`;
}
function lockedOnDisk(abs) {
  if (!existsSync17(abs)) return false;
  const fm = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(readFileSync17(abs, "utf8"));
  return fm !== null && /^locked:[ \t]*true[ \t]*\r?$/m.test(fm[1]);
}
async function entityWriteCmd(opts) {
  if (!opts.inputPath || !existsSync17(opts.inputPath)) {
    throw new Error(`entity-write: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync17(opts.inputPath, "utf8"));
  const cfg = readPluginConfig();
  const idx = loadEntityIndex(cfg.repoPath);
  let written = 0;
  const paths = [];
  const skippedLocked = [];
  for (const { entry, body } of items) {
    delete entry.locked;
    if (entry.project === void 0) entry.project = null;
    const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (!isDate(entry.createdAt)) entry.createdAt = today;
    if (!isDate(entry.updatedAt)) entry.updatedAt = today;
    for (const k2 of ["aliases", "sourceMemoryIds", "sourceSessions", "sourceFiles", "relatedEntities"]) {
      if (!Array.isArray(entry[k2])) entry[k2] = [];
    }
    normalizeEntityPageForWrite(entry);
    entry.path = entityPath(entry);
    const entRoot = resolve6(join20(cfg.repoPath, "memory", "entities"));
    mkdirSync10(entRoot, { recursive: true });
    const memRoot = entRoot;
    const abs = resolve6(join20(cfg.repoPath, entry.path));
    if (abs !== memRoot && !abs.startsWith(memRoot + sep5)) {
      throw new Error(`entity-write: refusing to write outside memory/entities/: ${entry.path}`);
    }
    mkdirSync10(dirname6(abs), { recursive: true });
    const realParent = realpathSync(dirname6(abs));
    const realRoot = realpathSync(entRoot);
    if (realParent !== realRoot && !realParent.startsWith(realRoot + sep5)) {
      throw new Error(`entity-write: refusing to write outside memory/entities/ (symlink guard): ${entry.path}`);
    }
    if (lockedOnDisk(abs) || idx.entries[entry.id]?.locked === true) {
      skippedLocked.push(entry.id);
      continue;
    }
    const resolvedBody = body;
    writeFileSync10(abs, renderEntityMarkdown(entry, resolvedBody));
    upsertEntity(idx, entry);
    written++;
    paths.push(entry.path);
  }
  saveEntityIndex(cfg.repoPath, idx);
  return { written, paths, skippedLocked };
}
var init_entity_write = __esm({
  "src/commands/entity-write.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store4();
    init_render2();
  }
});

// src/entity/parse.ts
function parseArr2(v) {
  const t2 = (v ?? "").trim();
  if (t2 === "" || t2 === "[]" || t2 === "undefined" || t2 === "null") return [];
  if (t2.startsWith("[")) {
    try {
      const parsed = JSON.parse(t2);
      if (Array.isArray(parsed)) return parsed;
    } catch {
    }
  }
  return t2.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean);
}
function parseScalar2(v) {
  const t2 = v.trim();
  return t2 === "null" || t2 === "undefined" || t2 === "" ? null : t2;
}
function parseDate2(v) {
  const t2 = (v ?? "").trim();
  return t2 === "undefined" || t2 === "null" ? "" : t2;
}
function parseEntityMarkdown(md) {
  const fm = readFrontmatterBlock(md);
  if (!fm) return null;
  if (!fm.id || !fm.kind) return null;
  return {
    id: fm.id,
    kind: fm.kind,
    scope: fm.scope ?? "",
    project: parseScalar2(fm.project ?? "null"),
    title: fm.title ?? "",
    aliases: parseArr2(fm.aliases ?? "[]"),
    sourceMemoryIds: parseArr2(fm.sourceMemoryIds ?? "[]"),
    sourceSessions: parseArr2(fm.sourceSessions ?? "[]"),
    sourceFiles: parseArr2(fm.sourceFiles ?? "[]"),
    relatedEntities: parseArr2(fm.relatedEntities ?? "[]"),
    path: "",
    // filled by caller from the file path
    createdAt: parseDate2(fm.createdAt),
    updatedAt: parseDate2(fm.updatedAt),
    ...fm.locked?.trim() === "true" ? { locked: true } : {}
  };
}
var init_parse2 = __esm({
  "src/entity/parse.ts"() {
    "use strict";
    init_frontmatter();
  }
});

// src/commands/entity-index.ts
var entity_index_exports = {};
__export(entity_index_exports, {
  entityIndexCmd: () => entityIndexCmd
});
import { existsSync as existsSync18, readFileSync as readFileSync18, readdirSync as readdirSync3, writeFileSync as writeFileSync11, statSync as statSync3 } from "node:fs";
import { join as join21, relative as relative3 } from "node:path";
function walkMd2(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries;
    try {
      entries = readdirSync3(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p2 = join21(cur, e.name);
      if (e.isDirectory()) stack.push(p2);
      else if (e.isFile() && e.name.endsWith(".md")) out.push(p2);
    }
  }
  return out;
}
async function entityIndexCmd() {
  const cfg = readPluginConfig();
  const entitiesRoot = join21(cfg.repoPath, "memory", "entities");
  const idx = emptyEntityIndex();
  let indexed = 0;
  let healed = 0;
  let skipped = 0;
  assertNoSymlinkedComponent(cfg.repoPath, entitiesRoot, "entity-index");
  if (existsSync18(entitiesRoot)) {
    for (const abs of walkMd2(entitiesRoot)) {
      let md = readFileSync18(abs, "utf8");
      const mtimeDate = new Date(statSync3(abs).mtimeMs).toISOString().slice(0, 10);
      const fixed = healUndefinedFrontmatter(md, mtimeDate);
      if (fixed !== null) {
        writeFileSync11(abs, fixed);
        md = fixed;
        healed++;
      }
      const entry = parseEntityMarkdown(md);
      if (!entry) {
        skipped++;
        continue;
      }
      entry.path = relative3(cfg.repoPath, abs);
      upsertEntity(idx, entry);
      indexed++;
    }
  }
  saveEntityIndex(cfg.repoPath, idx);
  return { indexed, healed, skipped };
}
var init_entity_index = __esm({
  "src/commands/entity-index.ts"() {
    "use strict";
    init_plugin_config();
    init_types4();
    init_index_store4();
    init_parse2();
    init_heal_frontmatter();
    init_path_guard();
  }
});

// src/entity/score.ts
function isEligible2(e, q2) {
  if (q2.kind && e.kind !== q2.kind) return false;
  if (e.scope === "global" || e.scope === "user") return true;
  if (q2.project && e.scope === `project:${q2.project}`) return true;
  return q2.project === null;
}
function scoreEntities(entries, q2) {
  const qTokens = new Set(tokenize(q2.text));
  const codeHits = codeSignalMatcher(q2.text);
  const out = [];
  for (const e of entries) {
    if (!isEligible2(e, q2)) continue;
    let score = 0;
    const why = [];
    if (qTokens.size > 0) {
      const text2 = `${e.title} ${e.aliases.join(" ")} ${e.relatedEntities.join(" ")}`;
      const haystack = new Set(tokenize(text2));
      let hits = 0;
      for (const t2 of qTokens) if (haystack.has(t2)) hits++;
      if (hits > 0) {
        score += hits * 5;
        why.push(`name\xD7${hits}`);
      }
      const code = hits > 0 ? codeHits(text2) : 0;
      if (code > 0) {
        score += code * CODE_SIGNAL_BONUS;
        why.push(`code\xD7${code}`);
      }
    }
    if (q2.project && e.scope === `project:${q2.project}`) {
      score += 4;
      why.push("scope:project");
    }
    if (e.scope === "global" || e.scope === "user") {
      score += 2;
      why.push(`scope:${e.scope}`);
    }
    score += recencyBoost2(e.updatedAt, q2.now);
    out.push({ entry: e, score, whyMatched: why.join(" ") || "scope-eligible" });
  }
  out.sort((a, b2) => b2.score - a.score || a.entry.id.localeCompare(b2.entry.id));
  return out;
}
function recencyBoost2(updatedAt, now2) {
  const days = (Date.parse(now2) - Date.parse(updatedAt)) / 864e5;
  if (!isFinite(days)) return 0;
  if (days < 0) return 0;
  if (days <= 7) return 2;
  if (days <= 30) return 1;
  return 0;
}
var init_score2 = __esm({
  "src/entity/score.ts"() {
    "use strict";
    init_tokenize();
  }
});

// src/commands/entity-query.ts
var entity_query_exports = {};
__export(entity_query_exports, {
  entityQueryCmd: () => entityQueryCmd
});
import { existsSync as existsSync19, readFileSync as readFileSync19, realpathSync as realpathSync2 } from "node:fs";
import { join as join22, resolve as resolve7, sep as sep6 } from "node:path";
function isKind(s) {
  const ok = ["file", "symbol", "api", "concept", "person"];
  return s && ok.includes(s) ? s : null;
}
function isEligibleMemory(m, now2, project) {
  if (m.status === "superseded") return false;
  if (isArchived(m)) return false;
  const validToDate = calendarDate(m.validTo);
  if (validToDate !== null && validToDate <= (calendarDate(now2) ?? now2)) return false;
  if (m.scope === "global" || m.scope === "user") return true;
  if (project && m.scope === `project:${project}`) return true;
  return project === null;
}
function isEligibleEntity(e, project) {
  if (e.scope === "global" || e.scope === "user") return true;
  if (project && e.scope === `project:${project}`) return true;
  return project === null;
}
async function entityQueryCmd(opts) {
  const cfg = readPluginConfig();
  const cwd = opts.cwd ?? process.cwd();
  const project = resolveProjectFromCwd(cwd, cfg.repoPath);
  const idx = loadEntityIndex(cfg.repoPath);
  const entries = Object.values(idx.entries);
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const scored = scoreEntities(entries, {
    project,
    text: opts.q ?? "",
    kind: isKind(opts.kind),
    now: now2
  });
  const payload = {
    project,
    entities: scored
  };
  if (opts.entity) {
    const entityName = opts.entity.toLowerCase();
    const memIdx = loadMemoryIndex(cfg.repoPath);
    const referencingMemories = Object.values(memIdx.entries).filter((m) => {
      if (!isEligibleMemory(m, now2, project)) return false;
      const inEntities = (Array.isArray(m.entities) ? m.entities : []).some((e) => e.toLowerCase() === entityName);
      const inTitle = m.title.toLowerCase().includes(entityName);
      return inEntities || inTitle;
    }).map((m) => ({
      id: m.id,
      title: m.title,
      type: m.type,
      sourceSessions: m.sourceSessions
    }));
    payload.referencingMemories = referencingMemories;
    const nameSlug = entityName.replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const entRoot = resolve7(join22(cfg.repoPath, "memory", "entities"));
    const matchedEntities = entries.filter((e) => isEligibleEntity(e, project)).filter((e) => {
      const titleMatch = e.title.toLowerCase() === entityName;
      const aliasMatch = (Array.isArray(e.aliases) ? e.aliases : []).some((a) => typeof a === "string" && a.toLowerCase() === entityName);
      const slugMatch = nameSlug.length > 0 && e.id.toLowerCase().endsWith("/" + nameSlug);
      return titleMatch || aliasMatch || slugMatch;
    }).map((e) => {
      const abs = resolve7(join22(cfg.repoPath, e.path));
      const inRoot = abs === entRoot || abs.startsWith(entRoot + sep6);
      let body = "";
      if (inRoot && existsSync19(abs)) {
        const realRoot = existsSync19(entRoot) ? realpathSync2(entRoot) : entRoot;
        const real = realpathSync2(abs);
        if (real === realRoot || real.startsWith(realRoot + sep6)) {
          body = readFileSync19(abs, "utf8");
        }
      }
      return { entry: e, body };
    });
    payload.matchedEntities = matchedEntities;
  }
  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
}
var init_entity_query = __esm({
  "src/commands/entity-query.ts"() {
    "use strict";
    init_plugin_config();
    init_project_resolve();
    init_index_store4();
    init_score2();
    init_index_store2();
    init_score();
    init_dates();
  }
});

// src/qa/render.ts
function arr3(xs) {
  return JSON.stringify(xs ?? []);
}
function req3(v, fallback) {
  return v == null || v === "" ? fallback : String(v);
}
function line2(key, value) {
  return `${key}: ${neutralizeControlChars(value)}`;
}
function normalizeQaEntryForWrite(entry) {
  const e = entry;
  for (const k2 of QA_SCALAR_FIELDS) {
    const v = e[k2];
    if (typeof v === "string") e[k2] = neutralizeControlChars(v);
  }
  for (const k2 of QA_ARRAY_FIELDS) {
    const v = e[k2];
    if (Array.isArray(v)) e[k2] = v.map((x2) => typeof x2 === "string" ? neutralizeControlChars(x2) : x2);
  }
  return entry;
}
function renderQaMarkdown(entry, body) {
  const fm = [
    "---",
    line2("id", String(entry.id)),
    line2("scope", String(entry.scope)),
    line2("project", entry.project == null ? "null" : JSON.stringify(entry.project)),
    line2("question", JSON.stringify(entry.question ?? "")),
    line2("answerSummary", JSON.stringify(entry.answerSummary ?? "")),
    line2("kind", String(entry.kind)),
    line2("tags", arr3(entry.tags)),
    line2("sources", arr3(entry.sources)),
    line2("sourceMemoryIds", arr3(entry.sourceMemoryIds)),
    line2("sourceSessions", arr3(entry.sourceSessions)),
    line2("relatedEntities", arr3(entry.relatedEntities)),
    line2("createdAt", req3(entry.createdAt, "")),
    line2("updatedAt", req3(entry.updatedAt, "")),
    "---"
  ].join("\n");
  const trimmedBody = body.replace(/^\n+/, "").replace(/\n+$/, "");
  return `${fm}

# ${neutralizeControlChars(String(entry.question ?? ""))}

${trimmedBody}
`;
}
var QA_SCALAR_FIELDS, QA_ARRAY_FIELDS;
var init_render3 = __esm({
  "src/qa/render.ts"() {
    "use strict";
    init_gate();
    QA_SCALAR_FIELDS = [
      "id",
      "scope",
      "kind",
      "createdAt",
      "updatedAt",
      "question",
      "answerSummary",
      "project"
    ];
    QA_ARRAY_FIELDS = ["tags", "sources", "sourceMemoryIds", "sourceSessions", "relatedEntities"];
  }
});

// src/qa/id.ts
import { createHash as createHash3 } from "node:crypto";
function normalizeSingleLine(s) {
  return neutralizeControlChars(s).replace(/\s+/g, " ").trim();
}
function shortHash(canonical2) {
  return createHash3("sha256").update(canonical2).digest("hex").slice(0, 8);
}
function qaSlug(question) {
  const canonical2 = normalizeSingleLine(question).toLowerCase();
  const hash = shortHash(canonical2);
  let kebab = canonical2.replace(UNSAFE2, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  kebab = kebab.slice(0, 48).replace(/-$/, "");
  return kebab ? `${kebab}-${hash}` : `q-${hash}`;
}
function qaId(_scope, project, question) {
  const scopeDir = project ?? "_global";
  return `qa/${scopeDir}/${qaSlug(question)}`;
}
var UNSAFE2;
var init_id = __esm({
  "src/qa/id.ts"() {
    "use strict";
    init_gate();
    UNSAFE2 = /[\\/:*?"'<>|\s.,;!()[\]{}@#$%^&+=`~]+/g;
  }
});

// src/commands/qa-write.ts
var qa_write_exports = {};
__export(qa_write_exports, {
  qaWriteCmd: () => qaWriteCmd
});
import { existsSync as existsSync20, lstatSync as lstatSync3, mkdirSync as mkdirSync11, readFileSync as readFileSync20, realpathSync as realpathSync3, writeFileSync as writeFileSync12 } from "node:fs";
import { dirname as dirname7, join as join23, resolve as resolve8, sep as sep7 } from "node:path";
function isUnder(child, parent) {
  return child === parent || child.startsWith(parent + sep7);
}
function isSafeProjectSlug(p2) {
  if (!/^[A-Za-z0-9._-]+$/.test(p2)) return false;
  if (p2 === "." || p2 === "..") return false;
  if (p2.endsWith(".")) return false;
  if (WIN_RESERVED.test(p2.split(".")[0])) return false;
  return true;
}
function qaPath(e) {
  const scopeDir = e.project ?? "_global";
  const slug = e.id.split("/").pop() ?? e.id;
  return `memory/qa/${scopeDir}/${slug}.md`;
}
async function qaWriteCmd(opts) {
  if (!opts.inputPath || !existsSync20(opts.inputPath)) {
    throw new Error(`qa-write: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync20(opts.inputPath, "utf8"));
  const cfg = readPluginConfig();
  const idx = loadQaIndex(cfg.repoPath);
  let written = 0;
  const paths = [];
  for (const { entry, body } of items) {
    entry.question = normalizeSingleLine(entry.question);
    entry.answerSummary = normalizeSingleLine(entry.answerSummary);
    {
      const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);
      const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      if (!isDate(entry.createdAt)) entry.createdAt = today;
      if (!isDate(entry.updatedAt)) entry.updatedAt = today;
      for (const k2 of ["tags", "sources", "sourceMemoryIds", "sourceSessions", "relatedEntities"]) {
        if (!Array.isArray(entry[k2])) entry[k2] = [];
      }
    }
    if (entry.scope.startsWith("project:")) {
      const slug = entry.scope.slice("project:".length).trim();
      if (!isSafeProjectSlug(slug)) {
        throw new Error(`qa-write: invalid project slug in scope ${JSON.stringify(entry.scope)}`);
      }
      entry.project = slug;
      entry.scope = `project:${slug}`;
    } else {
      const s = entry.scope.trim();
      if (s !== "global" && s !== "user") {
        throw new Error(`qa-write: invalid scope ${JSON.stringify(entry.scope)} (expected "global", "user", or "project:<slug>")`);
      }
      entry.scope = s;
      entry.project = null;
    }
    entry.id = qaId(entry.scope, entry.project, entry.question);
    normalizeQaEntryForWrite(entry);
    entry.path = qaPath(entry);
    const qaRoot = resolve8(join23(cfg.repoPath, "memory", "qa"));
    const abs = resolve8(join23(cfg.repoPath, entry.path));
    assertNoSymlinkedComponent(cfg.repoPath, dirname7(abs), "qa-write");
    if (abs !== qaRoot && !abs.startsWith(qaRoot + sep7)) {
      throw new Error(`qa-write: refusing to write outside memory/qa/: ${entry.path}`);
    }
    mkdirSync11(qaRoot, { recursive: true });
    const realRepo = realpathSync3(cfg.repoPath);
    const realRoot = realpathSync3(qaRoot);
    if (!isUnder(realRoot, realRepo)) {
      throw new Error(`qa-write: refusing to write outside memory/qa/ (symlink guard): ${entry.path}`);
    }
    mkdirSync11(dirname7(abs), { recursive: true });
    const realParent = realpathSync3(dirname7(abs));
    if (!isUnder(realParent, realRoot)) {
      throw new Error(`qa-write: refusing to write outside memory/qa/ (symlink guard): ${entry.path}`);
    }
    let leafStat;
    try {
      leafStat = lstatSync3(abs);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (leafStat?.isSymbolicLink()) {
      throw new Error(`qa-write: refusing to write through a symlinked target file (symlink guard): ${entry.path}`);
    }
    writeFileSync12(abs, renderQaMarkdown(entry, body));
    upsertQa(idx, entry);
    written++;
    paths.push(entry.path);
  }
  saveQaIndex(cfg.repoPath, idx);
  return { written, paths };
}
var WIN_RESERVED;
var init_qa_write = __esm({
  "src/commands/qa-write.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store3();
    init_render3();
    init_id();
    init_path_guard();
    WIN_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  }
});

// src/qa/parse.ts
function parseArr3(v) {
  const t2 = (v ?? "").trim();
  if (t2 === "" || t2 === "[]" || t2 === "undefined" || t2 === "null") return [];
  if (t2.startsWith("[")) {
    try {
      const parsed = JSON.parse(t2);
      if (Array.isArray(parsed)) return parsed;
    } catch {
    }
  }
  return t2.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean);
}
function parseProject(v) {
  const t2 = v.trim();
  if (t2 === "null" || t2 === "undefined" || t2 === "") return null;
  if (t2.startsWith('"')) {
    try {
      const p2 = JSON.parse(t2);
      if (typeof p2 === "string") return p2;
    } catch {
    }
  }
  return t2;
}
function parseDate3(v) {
  const t2 = (v ?? "").trim();
  return t2 === "undefined" || t2 === "null" ? "" : t2;
}
function parseQuoted(v) {
  const t2 = v.trim();
  if (t2.startsWith('"')) {
    try {
      const p2 = JSON.parse(t2);
      if (typeof p2 === "string") return p2;
    } catch {
    }
  }
  return t2;
}
function parseQaMarkdown(md) {
  const fm = readFrontmatterBlock(md);
  if (!fm) return null;
  if (!fm.id || !fm.kind) return null;
  return {
    id: fm.id,
    scope: fm.scope ?? "",
    project: parseProject(fm.project ?? "null"),
    question: parseQuoted(fm.question ?? ""),
    answerSummary: parseQuoted(fm.answerSummary ?? ""),
    kind: fm.kind,
    tags: parseArr3(fm.tags ?? "[]"),
    sources: parseArr3(fm.sources ?? "[]"),
    sourceMemoryIds: parseArr3(fm.sourceMemoryIds ?? "[]"),
    sourceSessions: parseArr3(fm.sourceSessions ?? "[]"),
    relatedEntities: parseArr3(fm.relatedEntities ?? "[]"),
    path: "",
    createdAt: parseDate3(fm.createdAt),
    updatedAt: parseDate3(fm.updatedAt)
  };
}
var init_parse3 = __esm({
  "src/qa/parse.ts"() {
    "use strict";
    init_frontmatter();
  }
});

// src/commands/qa-index.ts
var qa_index_exports = {};
__export(qa_index_exports, {
  qaIndexCmd: () => qaIndexCmd
});
import { existsSync as existsSync21, readFileSync as readFileSync21, readdirSync as readdirSync4, writeFileSync as writeFileSync13, statSync as statSync4 } from "node:fs";
import { join as join24, relative as relative4 } from "node:path";
function walkMd3(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries;
    try {
      entries = readdirSync4(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p2 = join24(cur, e.name);
      if (e.isDirectory()) stack.push(p2);
      else if (e.isFile() && e.name.endsWith(".md")) out.push(p2);
    }
  }
  return out;
}
async function qaIndexCmd() {
  const cfg = readPluginConfig();
  const qaRoot = join24(cfg.repoPath, "memory", "qa");
  const idx = emptyQaIndex();
  let indexed = 0;
  let healed = 0;
  let skipped = 0;
  assertNoSymlinkedComponent(cfg.repoPath, qaRoot, "qa-index");
  if (existsSync21(qaRoot)) {
    for (const abs of walkMd3(qaRoot)) {
      let md = readFileSync21(abs, "utf8");
      const mtimeDate = new Date(statSync4(abs).mtimeMs).toISOString().slice(0, 10);
      const fixed = healUndefinedFrontmatter(md, mtimeDate);
      if (fixed !== null) {
        writeFileSync13(abs, fixed);
        md = fixed;
        healed++;
      }
      const entry = parseQaMarkdown(md);
      if (!entry) {
        skipped++;
        continue;
      }
      entry.path = relative4(cfg.repoPath, abs);
      upsertQa(idx, entry);
      indexed++;
    }
  }
  saveQaIndex(cfg.repoPath, idx);
  return { indexed, healed, skipped };
}
var init_qa_index = __esm({
  "src/commands/qa-index.ts"() {
    "use strict";
    init_plugin_config();
    init_types3();
    init_index_store3();
    init_parse3();
    init_path_guard();
    init_heal_frontmatter();
  }
});

// src/qa/score.ts
function isEligible3(e, q2) {
  if (q2.kind && e.kind !== q2.kind) return false;
  if (e.scope === "global" || e.scope === "user") return true;
  if (q2.project && e.scope === `project:${q2.project}`) return true;
  return q2.project === null;
}
function recencyBoost3(updatedAt, now2) {
  const days = (Date.parse(now2) - Date.parse(updatedAt)) / 864e5;
  if (!isFinite(days)) return 0;
  if (days < 0) return 0;
  if (days <= 7) return 2;
  if (days <= 30) return 1;
  return 0;
}
function scoreQa(entries, q2) {
  const qTokens = new Set(tokenize(q2.text));
  const codeHits = codeSignalMatcher(q2.text);
  const out = [];
  for (const e of entries) {
    if (!isEligible3(e, q2)) continue;
    let score = 0;
    const why = [];
    if (qTokens.size > 0) {
      const text2 = `${e.question} ${e.answerSummary} ${e.tags.join(" ")}`;
      const haystack = new Set(tokenize(text2));
      let hits = 0;
      for (const t2 of qTokens) if (haystack.has(t2)) hits++;
      if (hits > 0) {
        score += hits * 5;
        why.push(`text\xD7${hits}`);
      }
      const code = hits > 0 ? codeHits(text2) : 0;
      if (code > 0) {
        score += code * CODE_SIGNAL_BONUS;
        why.push(`code\xD7${code}`);
      }
    }
    if (q2.project && e.scope === `project:${q2.project}`) {
      score += 4;
      why.push("scope:project");
    }
    if (e.scope === "global" || e.scope === "user") {
      score += 2;
      why.push(`scope:${e.scope}`);
    }
    score += recencyBoost3(e.updatedAt, q2.now);
    out.push({ entry: e, score, whyMatched: why.join(" ") || "scope-eligible" });
  }
  out.sort((a, b2) => b2.score - a.score || a.entry.id.localeCompare(b2.entry.id));
  return out;
}
var init_score3 = __esm({
  "src/qa/score.ts"() {
    "use strict";
    init_tokenize();
  }
});

// src/commands/qa-query.ts
var qa_query_exports = {};
__export(qa_query_exports, {
  qaQueryCmd: () => qaQueryCmd
});
function isKind2(s) {
  const ok = ["compound", "troubleshooting", "decision", "operational"];
  return s && ok.includes(s) ? s : null;
}
async function qaQueryCmd(opts) {
  const cfg = readPluginConfig();
  const cwd = opts.cwd ?? process.cwd();
  const project = resolveProjectFromCwd(cwd, cfg.repoPath);
  const idx = loadQaIndex(cfg.repoPath);
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const scored = scoreQa(Object.values(idx.entries), {
    project,
    text: opts.q ?? "",
    kind: isKind2(opts.kind),
    now: now2
  });
  const compact = scored.map((s) => ({
    entry: {
      id: s.entry.id,
      scope: s.entry.scope,
      project: s.entry.project,
      question: s.entry.question,
      answerSummary: s.entry.answerSummary,
      kind: s.entry.kind,
      path: s.entry.path
    },
    score: s.score,
    whyMatched: s.whyMatched
  }));
  process.stdout.write(JSON.stringify({ project, qa: compact }, null, 2) + "\n");
}
var init_qa_query = __esm({
  "src/commands/qa-query.ts"() {
    "use strict";
    init_plugin_config();
    init_project_resolve();
    init_index_store3();
    init_score3();
  }
});

// src/memory/lint.ts
function entrySnapshot(e) {
  let s;
  try {
    s = JSON.stringify(e);
  } catch {
    s = String(e);
  }
  if (typeof s !== "string") s = String(s);
  return s.length > 120 ? s.slice(0, 120) + "\u2026" : s;
}
function safeValues(rec) {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return [];
  return Object.values(rec).filter(
    (v) => v !== null && typeof v === "object" && !Array.isArray(v)
  );
}
function validEntryExists(rec, id) {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return false;
  const v = rec[id];
  return v !== null && typeof v === "object" && !Array.isArray(v) && v.id === id;
}
function inScope2(scope, cwdProject) {
  if (typeof scope !== "string") return cwdProject === null;
  if (cwdProject === null) return true;
  if (scope === "global" || scope === "user") return true;
  const scopeProject = scope.startsWith("project:") ? scope.slice("project:".length) : null;
  return scopeProject === cwdProject;
}
function nearDuplicatePairs(entries, threshold = 0.8, candidateStatuses = /* @__PURE__ */ new Set(["active"])) {
  const candidates = entries.filter((e) => candidateStatuses.has(e.status));
  const buckets = /* @__PURE__ */ new Map();
  for (const e of candidates) {
    const key = JSON.stringify([e.type, e.scope, e.project ?? "_global"]);
    const arr4 = buckets.get(key) ?? [];
    arr4.push({ e, tokens: tokenize2(`${textOf(e.title)} ${textOf(e.summary)}`) });
    buckets.set(key, arr4);
  }
  const pairs = [];
  for (const group of buckets.values()) {
    for (let i2 = 0; i2 < group.length; i2++) {
      for (let j2 = i2 + 1; j2 < group.length; j2++) {
        try {
          const similarity = jaccard(group[i2].tokens, group[j2].tokens);
          if (similarity >= threshold) {
            const [a, b2] = [group[i2].e.id, group[j2].e.id].slice().sort();
            pairs.push({ a, b: b2, similarity });
          }
        } catch {
        }
      }
    }
  }
  return pairs;
}
function lintMemory(memoryIdx, entityIdx, qaIdx, opts) {
  const issues = [];
  const suggestions = [];
  const memEntries = safeValues(memoryIdx.entries).filter((e) => inScope2(e.scope, opts.project));
  for (const e of memEntries) {
    try {
      if (e.status === "active" && e.validTo !== null) {
        const vDate = calendarDate(e.validTo);
        if (vDate === null) {
          issues.push({
            check: "malformed-date",
            severity: "warning",
            layer: "memory",
            id: e.id,
            detail: `unparseable validTo=${JSON.stringify(e.validTo)}`
          });
        } else if (vDate <= opts.now) {
          issues.push({
            check: "expired",
            severity: "warning",
            layer: "memory",
            id: e.id,
            detail: `active memory expired at validTo=${e.validTo} (now ${opts.now})`
          });
        }
      }
      if (typeof e.supersedes === "string" && !validEntryExists(memoryIdx.entries, e.supersedes)) {
        issues.push({
          check: "dangling-supersedes",
          severity: "error",
          layer: "memory",
          id: e.id,
          detail: `supersedes a memory not in the index`,
          refs: [e.supersedes]
        });
      }
      if (typeof e.supersedes === "string" && validEntryExists(memoryIdx.entries, e.supersedes)) {
        const target = memoryIdx.entries[e.supersedes];
        if (target.status === "active") {
          issues.push({
            check: "superseded-conflict",
            severity: "error",
            layer: "memory",
            id: e.id,
            detail: `supersedes ${target.id} but that target is still status=active`,
            refs: [target.id]
          });
        }
      }
      const exemptProvenance = e.type === "core" || e.status === "pinned";
      if (!exemptProvenance && e.sourceSessions.length === 0 && e.sourceCommits.length === 0 && e.sourceFiles.length === 0) {
        issues.push({
          check: "missing-provenance",
          severity: "warning",
          layer: "memory",
          id: e.id,
          detail: `no sourceSessions/sourceCommits/sourceFiles \u2014 origin not traceable`
        });
      }
      if (opts.knownSessions && e.type !== "core" && e.status !== "pinned") {
        const ss = Array.isArray(e.sourceSessions) ? e.sourceSessions : [];
        if (ss.length > 0 && isStaleProvenance(ss, opts.knownSessions)) {
          issues.push({
            check: "stale-provenance",
            severity: "warning",
            layer: "memory",
            id: e.id,
            detail: `all ${ss.length} sourceSessions absent from the spool index \u2014 evidence gone`,
            refs: ss
          });
        }
      }
      for (const hit of scanLeaks(`${e.title}
${e.summary}`)) {
        issues.push({
          check: "leaky-content",
          severity: "warning",
          layer: "memory",
          id: e.id,
          detail: `${hit.kind} in title/summary: ${JSON.stringify(hit.sample)}`
        });
      }
      if (e.status === "active" && e.type === "episodic") {
        const age = daysBetween(opts.now, e.updatedAt);
        if (!isFinite(age)) {
          issues.push({
            check: "malformed-date",
            severity: "warning",
            layer: "memory",
            id: e.id,
            detail: `unparseable updatedAt=${JSON.stringify(e.updatedAt)}`
          });
        }
      }
    } catch {
      const eid = e && typeof e.id === "string" ? e.id : "<unknown>";
      issues.push({
        check: "malformed-entry",
        severity: "error",
        layer: "memory",
        id: eid,
        detail: `entry has unexpected field types and was skipped (snapshot: ${entrySnapshot(e)})`
      });
    }
  }
  const dupThreshold = opts.dupThreshold ?? 0.6;
  const active = memEntries.filter((e) => e.status === "active");
  for (const { a: id0, b: id1, similarity } of nearDuplicatePairs(active, dupThreshold)) {
    issues.push({
      check: "duplicate-like",
      severity: "info",
      layer: "memory",
      id: id0,
      detail: `near-duplicate of ${id1} (overlap ${similarity.toFixed(2)})`,
      refs: [id0, id1]
    });
  }
  const entEntries = safeValues(entityIdx.entries).filter((e) => inScope2(e.scope, opts.project));
  for (const e of entEntries) {
    try {
      if (Array.isArray(e.sourceMemoryIds)) {
        for (const mid of e.sourceMemoryIds) {
          if (typeof mid !== "string") continue;
          if (!validEntryExists(memoryIdx.entries, mid)) {
            issues.push({
              check: "entity-dangling-sourceMemoryId",
              severity: "warning",
              layer: "entity",
              id: e.id,
              detail: `sourceMemoryId not in memory index`,
              refs: [mid]
            });
          }
        }
        const stale = /* @__PURE__ */ new Map();
        for (const mid of e.sourceMemoryIds) {
          if (typeof mid !== "string") continue;
          const status = validEntryExists(memoryIdx.entries, mid) ? memoryIdx.entries[mid].status : "missing";
          if (status === "archived" || status === "superseded" || status === "missing") stale.set(mid, status);
        }
        if (stale.size > 0) {
          issues.push({
            check: "stale-entity",
            severity: "warning",
            layer: "entity",
            id: e.id,
            detail: `derived from ${stale.size} source memor${stale.size === 1 ? "y" : "ies"} no longer current (` + [...stale].map(([mid, status]) => `${mid}: ${status}`).join(", ") + `) \u2014 review this page`,
            refs: [...stale.keys()]
          });
        }
      }
      if (Array.isArray(e.relatedEntities)) {
        for (const rid of e.relatedEntities) {
          if (typeof rid !== "string") continue;
          if (!validEntryExists(entityIdx.entries, rid)) {
            issues.push({
              check: "entity-unknown-relatedEntity",
              severity: "warning",
              layer: "entity",
              id: e.id,
              detail: `relatedEntity not in entity index`,
              refs: [rid]
            });
          }
        }
      }
    } catch {
      const eid = e && typeof e.id === "string" ? e.id : "<unknown>";
      issues.push({
        check: "malformed-entry",
        severity: "error",
        layer: "entity",
        id: eid,
        detail: `entry has unexpected field types and was skipped (snapshot: ${entrySnapshot(e)})`
      });
    }
  }
  const qaEntries = safeValues(qaIdx.entries).filter((e) => inScope2(e.scope, opts.project));
  for (const e of qaEntries) {
    try {
      if (Array.isArray(e.sourceMemoryIds)) {
        for (const mid of e.sourceMemoryIds) {
          if (typeof mid !== "string") continue;
          if (!validEntryExists(memoryIdx.entries, mid)) {
            issues.push({
              check: "qa-dangling-sourceMemoryId",
              severity: "warning",
              layer: "qa",
              id: e.id,
              detail: `sourceMemoryId not in memory index`,
              refs: [mid]
            });
          }
        }
      }
      if (Array.isArray(e.relatedEntities)) {
        for (const rid of e.relatedEntities) {
          if (typeof rid !== "string") continue;
          if (!validEntryExists(entityIdx.entries, rid)) {
            issues.push({
              check: "qa-unknown-relatedEntity",
              severity: "warning",
              layer: "qa",
              id: e.id,
              detail: `relatedEntity not in entity index`,
              refs: [rid]
            });
          }
        }
      }
      const expectProject = e.scope.startsWith("project:") ? e.scope.slice("project:".length) : null;
      if (expectProject !== e.project) {
        issues.push({
          check: "qa-scope-leak",
          severity: "error",
          layer: "qa",
          id: e.id,
          detail: `scope=${e.scope} implies project=${JSON.stringify(expectProject)} but stored project=${JSON.stringify(e.project)}`
        });
      }
    } catch {
      const eid = e && typeof e.id === "string" ? e.id : "<unknown>";
      issues.push({
        check: "malformed-entry",
        severity: "error",
        layer: "qa",
        id: eid,
        detail: `entry has unexpected field types and was skipped (snapshot: ${entrySnapshot(e)})`
      });
    }
  }
  const clusterMin = opts.clusterMin ?? 2;
  const epis = active.filter((e) => e.type === "episodic");
  const byEntity = /* @__PURE__ */ new Map();
  for (const e of epis) {
    if (!Array.isArray(e.entities)) continue;
    for (const tok of e.entities) {
      if (typeof tok !== "string") continue;
      const key = `${e.project ?? "_global"}::${tok.toLowerCase()}`;
      const arr4 = byEntity.get(key) ?? [];
      arr4.push(e);
      byEntity.set(key, arr4);
    }
  }
  const seenClusters = /* @__PURE__ */ new Set();
  for (const group of byEntity.values()) {
    const ids = [...new Set(group.map((e) => e.id))].sort();
    if (ids.length < clusterMin) continue;
    const sig = ids.join("|");
    if (seenClusters.has(sig)) continue;
    seenClusters.add(sig);
    suggestions.push({
      check: "promotion-candidate",
      severity: "info",
      layer: "memory",
      id: ids[0],
      detail: `${ids.length} episodic entries share an entity \u2014 consider promoting a stable fact to semantic/procedural (agent decides)`,
      refs: ids
    });
  }
  return {
    generatedAt: opts.generatedAt ?? opts.now,
    counts: { issues: issues.length, suggestions: suggestions.length },
    issues,
    suggestions
  };
}
var tokenize2, textOf, jaccard, daysBetween;
var init_lint = __esm({
  "src/memory/lint.ts"() {
    "use strict";
    init_leak_scan();
    init_known_sessions();
    init_dates();
    tokenize2 = (s) => new Set(s.toLowerCase().split(/[^a-z0-9_]+/).filter((t2) => t2.length > 1));
    textOf = (v) => typeof v === "string" ? v : "";
    jaccard = (a, b2) => {
      if (a.size === 0 && b2.size === 0) return 0;
      let inter = 0;
      for (const t2 of a) if (b2.has(t2)) inter++;
      return inter / (a.size + b2.size - inter);
    };
    daysBetween = (a, b2) => (Date.parse(a) - Date.parse(b2)) / 864e5;
  }
});

// src/memory/proposal-store.ts
import { createHash as createHash4, randomBytes as randomBytes2 } from "node:crypto";
import { existsSync as existsSync22, linkSync, mkdirSync as mkdirSync12, readFileSync as readFileSync22, readdirSync as readdirSync5, rmSync as rmSync4, unlinkSync, writeFileSync as writeFileSync14 } from "node:fs";
import { join as join25, resolve as resolve9 } from "node:path";
function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.keys(v).sort().map((k2) => [k2, canonical(v[k2])]));
  }
  return v;
}
function sameChange(a, b2) {
  if (!a?.entry || !b2?.entry || typeof a.entry !== "object" || typeof b2.entry !== "object") return false;
  const strip = (e) => Object.fromEntries(Object.entries(e).filter(([k2, v]) => !VOLATILE.has(k2) && v !== void 0));
  const body = (x2) => typeof x2 === "string" ? x2.replace(/\r\n/g, "\n").trim() : "";
  return JSON.stringify(canonical(strip(a.entry))) === JSON.stringify(canonical(strip(b2.entry))) && body(a.body) === body(b2.body);
}
function proposalsDir(repoPath) {
  const repoHash = createHash4("sha256").update(resolve9(repoPath)).digest("hex").slice(0, 12);
  return join25(memariumHome(), "local-proposals", repoHash);
}
function guardQueuePath(targetAbs) {
  assertNoSymlinkedComponent(memariumHome(), targetAbs, "proposal-store");
}
function flatTargetKey(targetKey2) {
  if (targetKey2.includes("__")) {
    throw new Error(`proposal-store: target key may not contain "__": ${JSON.stringify(targetKey2)}`);
  }
  const flat = targetKey2.split("/").join("__");
  if (flat.includes("..") || flat.includes("/") || flat.includes("\\") || flat.length === 0) {
    throw new Error(`proposal-store: unsafe target key ${JSON.stringify(targetKey2)}`);
  }
  return flat;
}
function fileFor(repoPath, idOrKey) {
  const flat = idOrKey.includes("/") ? flatTargetKey(idOrKey) : flatTargetKey(idOrKey.split("__").join("/"));
  return join25(proposalsDir(repoPath), `${flat}.json`);
}
function readPending(file) {
  try {
    return JSON.parse(readFileSync22(file, "utf8"));
  } catch {
    return null;
  }
}
function publishProposal(repoPath, p2) {
  const dir = proposalsDir(repoPath);
  const flat = flatTargetKey(p2.targetKey);
  const file = join25(dir, `${flat}.json`);
  guardQueuePath(file);
  mkdirSync12(dir, { recursive: true });
  const data = JSON.stringify(p2, null, 2) + "\n";
  const tmp = join25(dir, `.${flat}.${process.pid}.${randomBytes2(6).toString("hex")}.tmp`);
  writeFileSync14(tmp, data, { flag: "wx" });
  try {
    try {
      linkSync(tmp, file);
      return { path: file, created: true };
    } catch (err) {
      const code = err.code;
      if (code !== "EEXIST") {
        if (!LINK_UNSUPPORTED.has(code)) throw err;
        try {
          writeFileSync14(file, data, { flag: "wx" });
          return { path: file, created: true };
        } catch (e2) {
          if (e2.code !== "EEXIST") throw e2;
        }
      }
    }
    const pending = readPending(file);
    if (pending && sameChange(pending.proposal, p2.proposal)) return { path: file, created: false };
    throw new Error(
      `proposal-store: a different proposal for "${p2.targetKey}" is already pending` + (pending ? ` (proposed entry "${pending.proposedEntryId}", queued ${pending.createdAt})` : " (its file is unreadable)") + ` \u2014 review it with memory-diff --id ${p2.targetKey}, then memory-approve or memory-reject it before queuing another`
    );
  } finally {
    try {
      unlinkSync(tmp);
    } catch {
    }
  }
}
function writeProposal(repoPath, p2) {
  return publishProposal(repoPath, p2).path;
}
function readProposal(repoPath, idOrKey) {
  let file;
  try {
    file = fileFor(repoPath, idOrKey);
  } catch {
    return null;
  }
  guardQueuePath(file);
  if (!existsSync22(file)) return null;
  try {
    return JSON.parse(readFileSync22(file, "utf8"));
  } catch {
    return null;
  }
}
function scanProposals(repoPath) {
  const dir = proposalsDir(repoPath);
  guardQueuePath(dir);
  if (!existsSync22(dir)) return { proposals: [], unreadable: [] };
  const proposals = [], unreadable = [];
  for (const name of readdirSync5(dir).sort()) {
    if (!name.endsWith(".json")) continue;
    const file = join25(dir, name);
    guardQueuePath(file);
    try {
      const p2 = JSON.parse(readFileSync22(file, "utf8"));
      if (p2 && typeof p2.targetKey === "string" && typeof p2.proposal?.entry?.id === "string") proposals.push(p2);
      else unreadable.push(name);
    } catch {
      unreadable.push(name);
    }
  }
  return { proposals, unreadable };
}
function listProposals(repoPath) {
  const dir = proposalsDir(repoPath);
  guardQueuePath(dir);
  if (!existsSync22(dir)) return [];
  const out = [];
  for (const name of readdirSync5(dir).sort()) {
    if (!name.endsWith(".json")) continue;
    const file = join25(dir, name);
    guardQueuePath(file);
    try {
      out.push(JSON.parse(readFileSync22(file, "utf8")));
    } catch {
    }
  }
  return out;
}
function deleteProposal(repoPath, idOrKey) {
  let file;
  try {
    file = fileFor(repoPath, idOrKey);
  } catch {
    return null;
  }
  guardQueuePath(file);
  if (!existsSync22(file)) return null;
  rmSync4(file);
  return file;
}
var VOLATILE, LINK_UNSUPPORTED;
var init_proposal_store = __esm({
  "src/memory/proposal-store.ts"() {
    "use strict";
    init_path_guard();
    init_memarium_home();
    VOLATILE = /* @__PURE__ */ new Set(["createdAt", "updatedAt", "path", "accessCount", "lastAccess"]);
    LINK_UNSUPPORTED = /* @__PURE__ */ new Set(["EPERM", "ENOTSUP", "EOPNOTSUPP", "ENOSYS", "EXDEV", "EACCES"]);
  }
});

// src/commands/memory-lint.ts
var memory_lint_exports = {};
__export(memory_lint_exports, {
  memoryLintCmd: () => memoryLintCmd
});
import { existsSync as existsSync23, readFileSync as readFileSync23 } from "node:fs";
import { join as join26 } from "node:path";
function readBody(repoPath, entry) {
  try {
    const md = readFileSync23(join26(repoPath, entry.path), "utf8");
    const afterFm = md.replace(/^---\n[\s\S]*?\n---\n?/, "");
    return afterFm.replace(/^\s*#[^\n]*\n+/, "").trim();
  } catch {
    return "";
  }
}
function proposeStalenessFixes(repoPath, idx, report, now2) {
  const queued = [];
  const state = loadFactState(repoPath);
  for (const f of report.issues) {
    if (f.layer !== "memory" || f.check !== "expired") continue;
    const live = idx.entries[f.id];
    if (!live || live.status === "superseded") continue;
    const fixed = { ...live, status: "superseded", updatedAt: now2 };
    fixed.path = canonicalMemoryPath(fixed);
    const tKey = targetKey(fixed);
    const p2 = {
      proposalId: flatTargetKey(tKey),
      targetKey: tKey,
      proposedEntryId: fixed.id,
      action: deriveAction(fixed, idx.entries),
      rationale: `auto-staleness: ${f.detail} \u2192 mark superseded`,
      sourceSession: null,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      // full ISO, matching memory-propose + the MemoryProposal.createdAt contract
      ...((rows) => ({ targetVersion: combinedVersion(rows), targetRows: rows }))(rowVersions(state, fixed)),
      proposal: { entry: fixed, body: readBody(repoPath, live) }
    };
    try {
      writeProposal(repoPath, p2);
    } catch {
      continue;
    }
    queued.push(tKey);
  }
  return queued;
}
function readIndexOnce(repoPath, rel, layer, empty) {
  const p2 = join26(repoPath, rel);
  if (!existsSync23(p2)) return { index: empty, finding: null };
  let parsed;
  try {
    parsed = JSON.parse(readFileSync23(p2, "utf8"));
  } catch {
    return { index: empty, finding: {
      check: "corrupt-index",
      severity: "error",
      layer,
      id: rel,
      detail: "index file is not valid JSON \u2014 treated as empty; findings for this layer may be incomplete"
    } };
  }
  const ok = parsed && typeof parsed === "object" && parsed.version === 1 && typeof parsed.entries === "object" && parsed.entries !== null && !Array.isArray(parsed.entries);
  if (!ok) {
    return { index: empty, finding: {
      check: "corrupt-index",
      severity: "error",
      layer,
      id: rel,
      detail: "index file is not a valid v1 index (version/entries shape) \u2014 treated as empty; findings for this layer may be incomplete"
    } };
  }
  return { index: parsed, finding: null };
}
function humanReport(r2) {
  const lines = [];
  lines.push(`# memory-lint \u2014 ${r2.counts.issues} issue(s), ${r2.counts.suggestions} suggestion(s)`);
  const group = (title, fs) => {
    if (fs.length === 0) return;
    lines.push(`
## ${title}`);
    for (const f of fs) {
      lines.push(`- [${f.severity}] ${f.layer}/${f.check} \u2014 ${f.id}: ${f.detail}` + (f.refs && f.refs.length ? ` (refs: ${f.refs.join(", ")})` : ""));
    }
  };
  group("Issues", r2.issues);
  group("Suggestions", r2.suggestions);
  if (r2.counts.issues === 0 && r2.counts.suggestions === 0) lines.push("\n\u2713 clean");
  return lines.join("\n") + "\n";
}
async function memoryLintCmd(opts) {
  const cfg = readPluginConfig();
  let project = null;
  if (opts.cwd) {
    try {
      project = resolveProjectFromCwd(opts.cwd, cfg.repoPath);
    } catch {
      project = null;
    }
  }
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const knownSessions = loadKnownSessions(cfg.repoPath);
  const m = readIndexOnce(cfg.repoPath, MEMORY_INDEX_REL, "memory", emptyMemoryIndex());
  const e = readIndexOnce(cfg.repoPath, ENTITY_INDEX_REL, "entity", emptyEntityIndex());
  const q2 = readIndexOnce(cfg.repoPath, QA_INDEX_REL, "qa", emptyQaIndex());
  const report = lintMemory(m.index, e.index, q2.index, { now: now2, project, generatedAt: now2, knownSessions });
  const corrupt = [m.finding, e.finding, q2.finding].filter((f) => f !== null);
  if (corrupt.length) {
    report.issues = [...corrupt, ...report.issues];
    report.counts = { issues: report.issues.length, suggestions: report.suggestions.length };
  }
  const fixed = opts.fix ? proposeStalenessFixes(cfg.repoPath, m.index, report, now2) : [];
  if (opts.json) {
    process.stdout.write(JSON.stringify(opts.fix ? { ...report, fixesProposed: fixed } : report, null, 2) + "\n");
  } else {
    let out = humanReport(report);
    if (opts.fix) {
      out += fixed.length ? `
${fixed.length} staleness fix(es) queued as proposals \u2014 review with \`memory-diff\` then \`memory-approve\`:
` + fixed.map((k2) => `  - ${k2}`).join("\n") + "\n" : "\nNo auto-fixable staleness (no expired active entries).\n";
    }
    process.stdout.write(out);
  }
}
var init_memory_lint = __esm({
  "src/commands/memory-lint.ts"() {
    "use strict";
    init_plugin_config();
    init_project_resolve();
    init_index_store2();
    init_index_store4();
    init_index_store3();
    init_types2();
    init_types4();
    init_types3();
    init_lint();
    init_known_sessions();
    init_proposal_store();
    init_evidence_time();
    init_gate();
  }
});

// src/memory/archive.ts
function daysBetween2(now2, then) {
  const a = Date.parse(now2), b2 = Date.parse(then);
  if (!isFinite(a) || !isFinite(b2)) return NaN;
  return (a - b2) / 864e5;
}
function importanceOf(e) {
  const v = e.importance;
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function updatedAtMs(e) {
  return epochMs(e.updatedAt);
}
function archivable(e) {
  return e.type !== "core" && e.status !== "pinned" && e.status !== "archived";
}
function planArchival(entries, usage, opts) {
  const chosen = /* @__PURE__ */ new Map();
  const pick2 = (id, reason) => {
    if (!chosen.has(id)) chosen.set(id, reason);
  };
  const nowDate = calendarDate(opts.now) ?? opts.now;
  const pending = opts.pendingTargets ?? /* @__PURE__ */ new Set();
  const held = /* @__PURE__ */ new Map();
  const hold = (id, reason, because) => {
    const had = held.get(id);
    if (had && (had.because === "pending-proposal" || because !== "pending-proposal")) return;
    held.set(id, { id, reason, because });
  };
  const ruleFor = (e) => {
    if (e.status === "superseded") return { reason: "superseded-cleanup", sourceMissing: false };
    const validToDate = calendarDate(e.validTo);
    if (validToDate !== null && validToDate <= nowDate) return { reason: "expired", sourceMissing: false };
    if (e.type === "episodic" && daysBetween2(opts.now, e.updatedAt) > opts.episodicMaxAgeDays) {
      return { reason: `stale-episodic:>${opts.episodicMaxAgeDays}d`, sourceMissing: false };
    }
    const sourceMissing = opts.knownSessions !== void 0 && Array.isArray(e.sourceSessions) && e.sourceSessions.length > 0 && isStaleProvenance(e.sourceSessions, opts.knownSessions);
    if (sourceMissing && !DURABLE_TYPES.has(e.type)) return { reason: "stale-provenance", sourceMissing };
    const count = usage[e.id]?.count ?? e.accessCount ?? 0;
    const imp = importanceOf(e);
    if ((e.type === "semantic" || e.type === "procedural") && count === 0 && imp !== null && imp <= opts.unusedMaxImportance && daysBetween2(opts.now, e.updatedAt) > opts.unusedMinAgeDays) {
      return { reason: "unused-low-value", sourceMissing };
    }
    return { reason: null, sourceMissing };
  };
  for (const e of entries) {
    if (!archivable(e)) continue;
    const { reason, sourceMissing } = ruleFor(e);
    if (reason !== null && pending.has(e.id)) {
      hold(e.id, reason, "pending-proposal");
      continue;
    }
    if (reason !== null) {
      pick2(e.id, reason);
      continue;
    }
    if (sourceMissing) hold(e.id, "stale-provenance", "source-not-indexed");
  }
  const byId = new Map(entries.map((e) => [e.id, e]));
  for (const { a, b: b2 } of nearDuplicatePairs(entries, 0.8, /* @__PURE__ */ new Set(["active", "pinned"]))) {
    const ea = byId.get(a), eb = byId.get(b2);
    if (!ea || !eb) continue;
    const ia = importanceOf(ea), ib = importanceOf(eb);
    if (ia === null || ib === null) continue;
    let loser;
    if (ia !== ib) {
      loser = ia < ib ? ea : eb;
    } else {
      const ta = updatedAtMs(ea), tb = updatedAtMs(eb);
      if (ta === null || tb === null) continue;
      loser = ta <= tb ? ea : eb;
    }
    const winner = loser === ea ? eb : ea;
    if (chosen.has(winner.id) || held.get(winner.id)?.because === "pending-proposal") continue;
    if (!archivable(loser)) continue;
    if (pending.has(loser.id)) {
      hold(loser.id, `near-duplicate-of:${winner.id}`, "pending-proposal");
      continue;
    }
    chosen.set(loser.id, `near-duplicate-of:${winner.id}`);
  }
  return {
    archive: [...chosen].map(([id, reason]) => ({ id, reason })),
    held: [...held.values()].filter((h2) => !chosen.has(h2.id))
  };
}
var ARCHIVE_DEFAULTS, DURABLE_TYPES;
var init_archive = __esm({
  "src/memory/archive.ts"() {
    "use strict";
    init_lint();
    init_known_sessions();
    init_dates();
    ARCHIVE_DEFAULTS = { episodicMaxAgeDays: 90, unusedMinAgeDays: 60, unusedMaxImportance: 2 };
    DURABLE_TYPES = /* @__PURE__ */ new Set(["semantic", "procedural"]);
  }
});

// src/memory/overlay-conflict.ts
import { readFileSync as readFileSync24 } from "node:fs";
import { join as join27, resolve as resolve10 } from "node:path";
function compareStringSet(a, b2) {
  const norm = (v) => {
    if (v === void 0 || v === null) return [];
    if (!Array.isArray(v)) return null;
    return [...v].sort();
  };
  const sa = norm(a);
  const sb = norm(b2);
  if (sa === null || sb === null) return "uncomparable";
  return sa.length === sb.length && sa.every((v, i2) => v === sb[i2]) ? "same" : "different";
}
function hasWellFormedCollections(row) {
  const r2 = row;
  return COLLECTION_FIELDS.every((f) => {
    const v = r2[f];
    return v === void 0 || v === null || Array.isArray(v);
  });
}
function sameMemoryContent(a, b2) {
  return a.id === b2.id && a.status === b2.status && a.title === b2.title && a.summary === b2.summary && a.importance === b2.importance && a.confidence === b2.confidence && a.createdAt === b2.createdAt && (a.validTo ?? null) === (b2.validTo ?? null) && (a.validFrom ?? null) === (b2.validFrom ?? null) && (a.supersedes ?? null) === (b2.supersedes ?? null) && (a.archivedReason ?? null) === (b2.archivedReason ?? null) && (a.archivedAt ?? null) === (b2.archivedAt ?? null) && a.type === b2.type && a.scope === b2.scope && (a.project ?? null) === (b2.project ?? null) && (a.trust ?? "unknown") === (b2.trust ?? "unknown") && compareStringSet(a.entities, b2.entities) === "same";
}
function extractBody(md) {
  const norm = md.replace(/\r\n/g, "\n");
  if (!/^---\n[\s\S]*?\n---\n?/.test(norm)) return null;
  const afterFm = norm.replace(/^---\n[\s\S]*?\n---\n?/, "");
  if (!/^\n*# [^\n]*/.test(afterFm)) return null;
  return afterFm.replace(/^\n*# [^\n]*\n*/, "").replace(/\n+$/, "");
}
function canonicalRel(entry) {
  try {
    return canonicalMemoryPath(entry);
  } catch {
    return null;
  }
}
function readBodyAt(root, rel) {
  if (!root || !rel) return null;
  try {
    return extractBody(readFileSync24(resolve10(join27(root, rel)), "utf8"));
  } catch {
    return null;
  }
}
function isOverlayConflict(local, overlay, roots) {
  if (overlay === void 0 || overlay === null) return false;
  if (typeof overlay !== "object" || Array.isArray(overlay)) return true;
  try {
    return divergesFromOverlay(local, overlay, roots);
  } catch {
    return true;
  }
}
function divergesFromOverlay(local, ov, roots) {
  const ovMs = epochMs(ov.updatedAt);
  const localMs = epochMs(local.updatedAt);
  if (ovMs === null || localMs === null) return true;
  if (!hasWellFormedCollections(ov) || !hasWellFormedCollections(local)) return true;
  const ovDay = calendarDate(ov.updatedAt);
  const localDay = calendarDate(local.updatedAt);
  if (ovDay !== localDay) return ovMs > localMs;
  if (!sameMemoryContent(local, ov)) return true;
  const localRel = canonicalRel(local);
  const overlayRel = canonicalRel(ov);
  if (localRel === null || overlayRel === null || localRel !== overlayRel) return true;
  const localBody = readBodyAt(roots.local, localRel);
  const overlayBody = readBodyAt(roots.overlay, overlayRel);
  if (localBody === null || overlayBody === null) return true;
  return localBody !== overlayBody;
}
var COLLECTION_FIELDS;
var init_overlay_conflict = __esm({
  "src/memory/overlay-conflict.ts"() {
    "use strict";
    init_gate();
    init_dates();
    COLLECTION_FIELDS = ["entities", "sourceSessions", "sourceCommits", "sourceFiles"];
  }
});

// src/commands/memory-archive.ts
var memory_archive_exports = {};
__export(memory_archive_exports, {
  memoryArchiveCmd: () => memoryArchiveCmd
});
async function memoryArchiveCmd(opts) {
  const cfg = readPluginConfig();
  const idx = loadMemoryIndex(cfg.repoPath);
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const usage = loadUsage(cfg.repoPath);
  const knownSessions = loadKnownSessions(cfg.repoPath);
  const rawCount = Object.keys(idx.entries ?? {}).length;
  const entries = Object.keys(idx.entries ?? {}).filter((key) => validEntryExists(idx.entries, key)).map((key) => idx.entries[key]).filter(isRewritableEntry);
  if (entries.length < rawCount) {
    console.warn(`memory-archive: skipped ${rawCount - entries.length} malformed index row(s)`);
  }
  const view2 = resolveMemoryView(cfg.repoPath);
  const overlayLoad = view2.roots.overlay ? loadMemoryIndexStrict(view2.roots.overlay) : { kind: "absent" };
  let localWinners;
  if (overlayLoad.kind === "corrupt") {
    console.warn(
      "memory-archive: overlay index unreadable \u2014 skipping archival this run to avoid clobbering sibling state"
    );
    localWinners = [];
  } else {
    const overlayEntries = overlayLoad.kind === "ok" ? overlayLoad.index.entries : {};
    const inCrossDeviceConflict = (e) => isOverlayConflict(e, overlayEntries[e.id], { local: cfg.repoPath, overlay: view2.roots.overlay });
    localWinners = entries.filter((e) => !inCrossDeviceConflict(e));
    const skippedOverlay = entries.length - localWinners.length;
    if (skippedOverlay > 0) {
      console.warn(`memory-archive: skipped ${skippedOverlay} id(s) in a cross-device conflict (a sibling holds a newer or divergent same-day copy)`);
    }
  }
  const queue = scanProposals(cfg.repoPath);
  if (queue.unreadable.length > 0) {
    const msg = `memory-archive: the pending-proposal queue has ${queue.unreadable.length} unreadable file(s) (${queue.unreadable.join(", ")}); a queued decision may protect a memory this run would archive, so ${opts.apply ? "nothing was archived" : "this plan may archive one"}. Repair the file, or remove it with memory-reject --id <file name without .json>, then re-run.`;
    if (opts.apply) throw new Error(msg);
    console.warn(msg);
  }
  const pendingTargets = /* @__PURE__ */ new Set();
  for (const p2 of queue.proposals) {
    if (typeof p2.targetKey === "string") pendingTargets.add(p2.targetKey);
    const entry = p2.proposal?.entry;
    if (entry && typeof entry.id === "string") for (const id of affectedRows(entry)) pendingTargets.add(id);
  }
  const plan = planArchival(localWinners, usage, { now: now2, ...ARCHIVE_DEFAULTS, knownSessions, pendingTargets });
  const project = opts.cwd ? resolveProjectFromCwd(opts.cwd, cfg.repoPath) : null;
  const held = project === null ? plan.held : plan.held.filter((h2) => {
    const scope = idx.entries[h2.id]?.scope;
    return scope === `project:${project}` || scope === "global" || scope === "user";
  });
  if (!opts.apply) {
    if (opts.json) console.log(JSON.stringify({ ...plan, held, ...queue.unreadable.length ? { queueUnreadable: queue.unreadable } : {} }, null, 2));
    else {
      if (plan.archive.length === 0) console.log("nothing to archive");
      else plan.archive.forEach((a) => console.log(`archive ${a.id}  (${a.reason})`));
      held.forEach((h2) => console.log(`keep    ${h2.id}  (${h2.reason}; ${heldWhy(h2)})`));
    }
    return;
  }
  const planned = [];
  for (const { id, reason } of plan.archive) {
    if (!validEntryExists(idx.entries, id)) continue;
    const e = idx.entries[id];
    if (!isRewritableEntry(e)) continue;
    if (e.type === "core" || e.status === "pinned" || e.status === "archived") continue;
    planned.push({ ...e, status: "archived", archivedAt: now2, archivedReason: reason, updatedAt: now2 });
  }
  for (const next of planned) assertMemoryBodyRecoverable(cfg.repoPath, next);
  const snapshots = planned.map((next) => snapshotMemoryEntryFile(cfg.repoPath, next));
  let archived = 0;
  try {
    for (const next of planned) {
      writeMemoryEntryFile(cfg.repoPath, next);
      idx.entries[next.id] = next;
      archived++;
    }
  } catch (err) {
    rollbackMemoryWrites("memory-archive: a .md rewrite failed mid-batch", snapshots, err);
  }
  if (archived > 0) {
    try {
      saveMemoryIndex(cfg.repoPath, idx);
    } catch (err) {
      rollbackMemoryWrites("memory-archive: index save failed", snapshots, err);
    }
  }
  console.log(opts.json ? JSON.stringify({ archived, held }) : `archived ${archived}`);
  if (!opts.json) for (const h2 of held) console.warn(`memory-archive: kept ${h2.id} (${h2.reason}; ${heldWhy(h2)})`);
}
function heldWhy(h2) {
  return h2.because === "pending-proposal" ? "a pending proposal would change it \u2014 approve or reject it first" : "its source sessions are not in this device's index; review it with memory-lint";
}
var init_memory_archive = __esm({
  "src/commands/memory-archive.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store2();
    init_usage_store();
    init_archive();
    init_known_sessions();
    init_lint();
    init_source_resolver();
    init_overlay_conflict();
    init_apply();
    init_proposal_store();
    init_project_resolve();
    init_evidence_time();
  }
});

// src/commands/memory-unarchive.ts
var memory_unarchive_exports = {};
__export(memory_unarchive_exports, {
  memoryUnarchiveCmd: () => memoryUnarchiveCmd
});
async function memoryUnarchiveCmd(opts) {
  const cfg = readPluginConfig();
  const idx = loadMemoryIndex(cfg.repoPath);
  const rows = idx.entries ?? {};
  const raw = rows[opts.id];
  if (raw === void 0 || raw === null) {
    console.log(`not archived: ${opts.id}`);
    return;
  }
  if (!validEntryExists(rows, opts.id)) {
    throw new Error(`refusing to unarchive ${opts.id}: index row is corrupt (key/id mismatch)`);
  }
  const e = rows[opts.id];
  if (e.status !== void 0 && e.status !== null && !isMemoryStatus(e.status)) {
    throw new Error(`refusing to unarchive ${opts.id}: index row is incomplete (${describeRewriteDefect("unsafe status")})`);
  }
  if (e.status !== "archived") {
    console.log(`not archived: ${opts.id}`);
    return;
  }
  const missing = missingRewriteField(e);
  if (missing) {
    throw new Error(`refusing to unarchive ${opts.id}: index row is incomplete (${describeRewriteDefect(missing)})`);
  }
  const view2 = resolveMemoryView(cfg.repoPath);
  const overlayLoad = view2.roots.overlay ? loadMemoryIndexStrict(view2.roots.overlay) : { kind: "absent" };
  if (overlayLoad.kind === "corrupt") {
    throw new Error(
      `refusing to unarchive ${opts.id}: the aggregated overlay index is unreadable \u2014 cannot rule out a newer/divergent copy on another device`
    );
  }
  const overlayEntries = overlayLoad.kind === "ok" ? overlayLoad.index.entries : {};
  if (isOverlayConflict(e, overlayEntries[opts.id], { local: cfg.repoPath, overlay: view2.roots.overlay })) {
    throw new Error(
      `refusing to unarchive ${opts.id}: a newer/divergent copy exists on another device \u2014 resolve there`
    );
  }
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const restoreSuperseded = e.archivedReason === "superseded-cleanup";
  const validToDate = calendarDate(e.validTo);
  const pastValidTo = !restoreSuperseded && validToDate !== null && validToDate <= now2;
  const next = {
    ...e,
    status: restoreSuperseded ? "superseded" : "active",
    archivedAt: null,
    archivedReason: null,
    updatedAt: now2,
    ...pastValidTo ? { validTo: null } : {}
  };
  const snapshot = snapshotMemoryEntryFile(cfg.repoPath, next);
  writeMemoryEntryFile(cfg.repoPath, next);
  idx.entries[opts.id] = next;
  try {
    saveMemoryIndex(cfg.repoPath, idx);
  } catch (err) {
    rollbackMemoryWrites(`unarchive ${opts.id}: index save failed`, [snapshot], err);
  }
  console.log(
    restoreSuperseded ? `restored ${opts.id} to superseded (its replacement is live; was archived as superseded-cleanup)` : pastValidTo ? `restored ${opts.id} (cleared past validTo=${e.validTo} so it is recallable again)` : `restored ${opts.id}`
  );
}
var init_memory_unarchive = __esm({
  "src/commands/memory-unarchive.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store2();
    init_apply();
    init_source_resolver();
    init_overlay_conflict();
    init_lint();
    init_dates();
  }
});

// src/commands/memory-propose.ts
var memory_propose_exports = {};
__export(memory_propose_exports, {
  memoryProposeCmd: () => memoryProposeCmd
});
import { existsSync as existsSync24, readFileSync as readFileSync25 } from "node:fs";
import { readFileSync as readFile, unlinkSync as unlinkSync2 } from "node:fs";
async function memoryProposeCmd(opts) {
  if (!opts.inputPath || !existsSync24(opts.inputPath)) {
    throw new Error(`memory-propose: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync25(opts.inputPath, "utf8"));
  const cfg = readPluginConfig();
  const idx = loadMemoryIndex(cfg.repoPath);
  assertNoBlockingLeak(items, "memory-propose");
  const state = loadFactState(cfg.repoPath);
  const order = items.flatMap((it, i2) => checkTimeOrder([it], state).map((v) => ({ ...v, index: i2 })));
  const crossDevice = items.flatMap((it, i2) => checkOverlaySupersedes([it], state).map((v) => ({ ...v, index: i2 })));
  if (crossDevice.length > 0) {
    throw new Error(
      `memory-propose: nothing was queued \u2014 ${crossDevice.length} item(s) supersede a fact from another device:
` + crossDevice.map((v) => `  - ${describeOverlaySupersede(v)}`).join("\n")
    );
  }
  items.forEach(({ entry }, i2) => {
    const gated = isGatedChange(entry, idx.entries) || isGatedChange(entry, state.view);
    if (!gated && !order.some((v) => v.index === i2 && v.blocked)) {
      throw new Error(
        `memory-propose: "${entry.id}" is not a gated change (not core/procedural/pinned and does not edit/supersede one) and is not a change held back for lack of verified newer evidence \u2014 use memory-write`
      );
    }
  });
  const keys = items.map(({ entry }) => targetKey(entry));
  const firstOf = /* @__PURE__ */ new Map();
  const duplicateItems = [];
  items.forEach((it, i2) => {
    const k2 = keys[i2];
    const j2 = firstOf.get(k2);
    if (j2 === void 0) {
      firstOf.set(k2, i2);
      return;
    }
    if (!sameChange(items[j2], it)) {
      throw new Error(
        `memory-propose: items ${j2} and ${i2} make different changes to "${k2}"; nothing was queued \u2014 queue one, have it reviewed (memory-approve / memory-reject), then propose the other`
      );
    }
    duplicateItems.push(i2);
  });
  const alreadyPending = [];
  for (const [k2, i2] of firstOf) {
    const pending = readProposal(cfg.repoPath, k2);
    if (pending && sameChange(pending.proposal, items[i2])) {
      alreadyPending.push(k2);
      continue;
    }
    if (pending) {
      throw new Error(
        `memory-propose: a different proposal for "${k2}" is already pending (proposed entry "${pending.proposedEntryId}", queued ${pending.createdAt}); nothing was queued \u2014 review it with memory-diff --id ${k2}, memory-approve or memory-reject it, then propose again`
      );
    }
  }
  const paths = [];
  const targetKeys = [];
  const proposedEntryIds = [];
  const created = [];
  try {
    for (const [tKey, i2] of firstOf) {
      if (alreadyPending.includes(tKey)) continue;
      const { entry, body, rationale, sourceSession } = items[i2];
      entry.path = canonicalMemoryPath(entry);
      const evidence = order.filter((v) => v.index === i2).map(({ index: _index, ...v }) => v);
      const targetRows = rowVersions(state, entry);
      const p2 = {
        proposalId: flatTargetKey(tKey),
        targetKey: tKey,
        proposedEntryId: entry.id,
        action: deriveAction(entry, state.view),
        rationale: rationale ?? null,
        sourceSession: sourceSession ?? null,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        ...evidence.length > 0 ? { evidence } : {},
        targetVersion: combinedVersion(targetRows),
        targetRows,
        proposal: { entry, body }
      };
      const r2 = publishProposal(cfg.repoPath, p2);
      if (!r2.created) {
        alreadyPending.push(tKey);
        continue;
      }
      created.push({ path: r2.path, data: readFile(r2.path, "utf8") });
      paths.push(r2.path);
      targetKeys.push(tKey);
      proposedEntryIds.push(entry.id);
    }
  } catch (err) {
    for (const c3 of created) {
      try {
        if (readFile(c3.path, "utf8") === c3.data) unlinkSync2(c3.path);
      } catch {
      }
    }
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`memory-propose: nothing was queued \u2014 ${msg}`);
  }
  return {
    proposed: paths.length,
    paths,
    targetKeys,
    proposedEntryIds,
    ...duplicateItems.length ? { duplicateItems } : {},
    ...alreadyPending.length ? { alreadyPending } : {}
  };
}
var init_memory_propose = __esm({
  "src/commands/memory-propose.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store2();
    init_gate();
    init_proposal_store();
    init_leak_scan();
    init_evidence_time();
  }
});

// src/commands/memory-diff.ts
var memory_diff_exports = {};
__export(memory_diff_exports, {
  memoryDiffCmd: () => memoryDiffCmd
});
function str(v) {
  return v === null || v === void 0 ? null : String(v);
}
function bodyPreview(body) {
  const first3 = body.split("\n").slice(0, 3).join("\n");
  return first3.length <= 240 ? first3 : first3.slice(0, 240);
}
function buildView(p2, live, state) {
  const proposed = p2.proposal.entry;
  const changes = [];
  for (const f of FIELDS) {
    const oldV = live ? str(live[f]) : null;
    const newV = str(proposed[f]);
    if (oldV !== newV) changes.push({ field: String(f), old: oldV, new: newV });
  }
  const isCreate = p2.action === "create" || !live;
  const body = p2.proposal.body;
  const display = {
    targetKey: p2.targetKey,
    proposedEntryId: p2.proposedEntryId,
    action: p2.action,
    type: String(proposed.type),
    title: proposed.title,
    summary: proposed.summary,
    scope: String(proposed.scope),
    status: String(proposed.status),
    importance: proposed.importance,
    confidence: proposed.confidence,
    rationale: p2.rationale,
    sourceSession: p2.sourceSession,
    changedFields: isCreate ? [] : changes.map((c3) => c3.field),
    bodyLineCount: body.split("\n").length,
    bodyPreview: bodyPreview(body)
  };
  return {
    targetKey: p2.targetKey,
    proposedEntryId: p2.proposedEntryId,
    action: p2.action,
    rationale: p2.rationale,
    sourceSession: p2.sourceSession,
    queuedAt: typeof p2.createdAt === "string" ? p2.createdAt : null,
    fieldChanges: changes,
    oldBody: live ? `(current: ${live.path})` : null,
    newBody: body,
    evidence: Array.isArray(p2.evidence) ? p2.evidence : [],
    ...now(p2, state),
    display
  };
}
function now(p2, state) {
  const current = state.view[p2.targetKey];
  const rows = rowVersions(state, p2.proposal.entry);
  const currentTargetVersion = combinedVersion(rows);
  const targetVersion = typeof p2.targetVersion === "string" ? p2.targetVersion : null;
  const was = p2.targetRows && typeof p2.targetRows === "object" ? p2.targetRows : null;
  const targetChanged = targetVersion === null ? null : targetVersion !== currentTargetVersion;
  const changedRows = targetChanged === false ? [] : Object.keys(rows).filter((id) => !was || was[id] !== rows[id]).map((id) => ({ id, summary: state.view[id] ? String(state.view[id].summary ?? "") : null, status: state.view[id] ? String(state.view[id].status) : null }));
  let evidenceNow = [];
  try {
    evidenceNow = checkTimeOrder([p2.proposal], state).map(({ index: _index, ...v }) => v);
  } catch {
    evidenceNow = [];
  }
  return {
    evidenceNow,
    targetVersion,
    currentTargetVersion,
    targetChanged,
    changedRows,
    currentTarget: current ? { summary: String(current.summary ?? ""), status: String(current.status) } : null
  };
}
function evidenceLines(v, indent) {
  const at = (x2) => x2 && typeof x2.observedAt === "string" ? x2.observedAt : "unverified";
  const lines = v.evidenceNow.map((e) => `${indent}observed: new evidence ${at(e.item)} \xB7 current ${e.targetId} ${at(e.target)} \u2192 ${e.order}${e.blocked ? " (held for review)" : ""}`);
  const rowsNow = v.changedRows.map((r2) => `${r2.id} ${r2.summary === null ? "absent" : `"${r2.summary}" [${r2.status}]`}`).join("; ");
  if (v.targetChanged === true) {
    lines.push(`${indent}CHANGED since queued: ${rowsNow} (version ${v.currentTargetVersion}); approving needs --confirm-target ${v.currentTargetVersion}`);
  } else if (v.targetChanged === null) {
    lines.push(`${indent}NOT VERIFIED: queued without a version, so changes since cannot be checked; now ${rowsNow} (version ${v.currentTargetVersion}); approving needs --confirm-target ${v.currentTargetVersion}`);
  }
  return lines;
}
function typeLabel(d) {
  return d.status === "pinned" ? `[${d.type}] [pinned]` : `[${d.type}]`;
}
function summarize(views) {
  const count = (pick2) => {
    const out = {};
    for (const v of views) {
      const k2 = pick2(v.display);
      out[k2] = (out[k2] ?? 0) + 1;
    }
    return out;
  };
  const keys = (test) => views.filter(test).map((v) => v.targetKey);
  const staleBefore = Date.now() - STALE_DAYS * 864e5;
  return {
    total: views.length,
    byAction: count((d) => d.action),
    byType: count((d) => d.type),
    byScope: count((d) => d.scope),
    targetChanged: keys((v) => v.targetChanged === true),
    unversioned: keys((v) => v.targetChanged === null),
    evidenceHeld: keys((v) => v.evidenceNow.some((e) => e.blocked)),
    waitingOverStaleDays: keys((v) => Date.parse(v.queuedAt ?? "") < staleBefore)
  };
}
function summaryLines(s) {
  const groups = (c3) => Object.entries(c3).sort((a, b2) => b2[1] - a[1] || a[0].localeCompare(b2[0])).map(([k2, n]) => `${k2} ${n}`).join(" \xB7 ");
  const flag = (label, keys) => keys.length === 0 ? [] : [`  ${label} (${keys.length}): ${keys.slice(0, 5).join(", ")}${keys.length > 5 ? ` +${keys.length - 5} more` : ""}`];
  return [
    `  action: ${groups(s.byAction)}`,
    `  type:   ${groups(s.byType)}`,
    `  scope:  ${groups(s.byScope)}`,
    ...flag("target changed since queued, needs --confirm-target", s.targetChanged),
    ...flag("queued without a version, needs --confirm-target", s.unversioned),
    ...flag("evidence not shown newer than the current fact", s.evidenceHeld),
    ...flag(`waiting over ${STALE_DAYS} days`, s.waitingOverStaleDays)
  ];
}
function renderList(views, summaryOnly = false) {
  if (views.length === 0) return "No pending memory proposals.";
  const lines = [`${views.length} pending memory proposal(s) \u2014 review before approving (do NOT blind-approve)`];
  if (summaryOnly || views.length > 1) lines.push(...summaryLines(summarize(views)));
  if (summaryOnly) return [...lines, "", "Each proposal: memory-diff \xB7 Full body: memory-diff --id <targetKey>"].join("\n");
  lines.push("");
  views.forEach((v, i2) => {
    const d = v.display;
    const changes = d.changedFields.length ? ` \xB7 changes: ${d.changedFields.join(", ")}` : "";
    lines.push(`[${i2 + 1}] ${typeLabel(d)} ${d.targetKey} (${d.action}${changes})`);
    lines.push(`    ${d.summary}`);
    const src = d.sourceSession ? `src ${d.sourceSession} \xB7 ` : "";
    lines.push(`    ${src}imp ${d.importance}${v.queuedAt ? ` \xB7 queued ${v.queuedAt.slice(0, 10)}` : ""}`);
    lines.push(...evidenceLines(v, "    "));
  });
  lines.push("");
  lines.push("Full body: memory-diff --id <targetKey>");
  lines.push("Apply: memory-approve --id <targetKey> (repeat --id for each one you reviewed) \xB7 Discard: memory-reject --id <targetKey>");
  return lines.join("\n");
}
function renderDetail(v) {
  const d = v.display;
  const lines = [
    `${typeLabel(d)} ${d.targetKey} (${d.action})`,
    `src ${d.sourceSession ?? "\u2014"} \xB7 imp ${d.importance} \xB7 conf ${d.confidence}`
  ];
  if (d.rationale) lines.push(`rationale: ${d.rationale}`);
  lines.push(...evidenceLines(v, ""));
  if (d.action !== "create" && v.fieldChanges.length) {
    lines.push("changes:");
    for (const c3 of v.fieldChanges) lines.push(`  ${c3.field}: ${c3.old ?? "(none)"} \u2192 ${c3.new ?? "(none)"}`);
  }
  lines.push("--- proposed body ---");
  lines.push(v.newBody.split("\n").map((l) => `    ${l}`).join("\n"));
  lines.push("");
  lines.push(`Apply: memory-approve --id ${d.targetKey} \xB7 Discard: memory-reject --id ${d.targetKey}`);
  return lines.join("\n");
}
async function memoryDiffCmd(opts) {
  try {
    const cfg = readPluginConfig();
    const idx = loadMemoryIndex(cfg.repoPath);
    const state = loadFactState(cfg.repoPath);
    let proposals;
    if (opts.id) {
      const one = readProposal(cfg.repoPath, opts.id);
      proposals = one ? [one] : [];
    } else {
      proposals = listProposals(cfg.repoPath);
    }
    const views = proposals.map((p2) => buildView(p2, state.view[p2.targetKey] ?? idx.entries[p2.targetKey], state));
    if (opts.json) {
      console.log(JSON.stringify(opts.summary ? summarize(views) : views, null, 2));
      return;
    }
    if (opts.id) {
      console.log(views.length ? renderDetail(views[0]) : "No pending memory proposals.");
      return;
    }
    console.log(renderList(views, opts.summary));
  } catch (e) {
    if (opts.json) {
      console.log("[]");
      return;
    }
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`memory-diff: unable to read proposals (${msg})`);
  }
}
var FIELDS, STALE_DAYS;
var init_memory_diff = __esm({
  "src/commands/memory-diff.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store2();
    init_proposal_store();
    init_evidence_time();
    FIELDS = [
      "type",
      "scope",
      "project",
      "title",
      "summary",
      "status",
      "confidence",
      "importance",
      "supersedes",
      "validFrom",
      "validTo"
    ];
    STALE_DAYS = 30;
  }
});

// src/commands/memory-approve.ts
var memory_approve_exports = {};
__export(memory_approve_exports, {
  confirmedFor: () => confirmedFor,
  memoryApproveCmd: () => memoryApproveCmd
});
import { existsSync as existsSync25, readdirSync as readdirSync6, rmSync as rmSync5 } from "node:fs";
import { join as join28 } from "node:path";
function refreshPrimers(repoPath, entry) {
  const dir = join28(repoPath, "memory", "_primer");
  if (!existsSync25(dir)) return [];
  assertNoSymlinkedComponent(repoPath, dir, "memory-approve");
  const deleted = [];
  const del = (file) => {
    if (!existsSync25(file)) return;
    assertNoSymlinkedComponent(repoPath, file, "memory-approve");
    rmSync5(file);
    deleted.push(file);
  };
  const deleteAll = () => {
    for (const name of readdirSync6(dir)) if (name.endsWith(".md")) del(join28(dir, name));
  };
  const scope = typeof entry.scope === "string" ? entry.scope : "";
  const project = scope.startsWith("project:") ? scope.slice("project:".length) : null;
  if (project && isSafePathSegment(project)) {
    del(join28(dir, `${project}.md`));
  } else {
    deleteAll();
  }
  return deleted;
}
async function memoryApproveCmd(opts) {
  if (!opts.id) throw new Error("memory-approve: --id <targetKey> is required");
  const cfg = readPluginConfig();
  const prop = readProposal(cfg.repoPath, opts.id);
  if (!prop) throw new Error(`memory-approve: no pending proposal for "${opts.id}"`);
  const state = loadFactState(cfg.repoPath);
  const crossDevice = checkOverlaySupersedes([prop.proposal], state);
  if (crossDevice.length > 0) {
    throw new Error(`memory-approve: nothing was applied \u2014 ${describeOverlaySupersede(crossDevice[0])}; reject this proposal and propose the change under that id`);
  }
  const rows = rowVersions(state, prop.proposal.entry);
  const now2 = combinedVersion(rows);
  const recorded = typeof prop.targetVersion === "string" ? prop.targetVersion : null;
  if (recorded !== now2 && ![opts.confirmTarget].flat().includes(now2)) {
    const was = prop.targetRows && typeof prop.targetRows === "object" ? prop.targetRows : null;
    const changed = Object.keys(rows).filter((id) => !was || was[id] !== rows[id]);
    const describe = changed.map((id) => {
      const cur = state.view[id];
      return `${id}: ${cur ? `"${cur.summary}" [${cur.status}]` : "absent"}`;
    }).join("; ");
    throw new Error(
      `memory-approve: nothing was applied \u2014 ` + (recorded === null ? `"${prop.targetKey}" was queued without a version (before 0.22.11), so whether its rows changed cannot be checked` : `rows this proposal changes were updated after it was queued`) + ` (now: ${describe}; current version ${now2}). Review them with memory-diff --id ${prop.targetKey}, then run memory-approve --id ${prop.targetKey} --confirm-target ${now2} to apply over this version, or memory-reject it.`
    );
  }
  const report = applyMemoryItems(cfg.repoPath, [prop.proposal], { overlay: state.overlay });
  const path = deleteProposal(cfg.repoPath, prop.targetKey);
  if (!path) {
    throw new Error(
      `memory-approve: applied "${prop.targetKey}" to live memory, but its proposal could not be removed from the queue \u2014 remove it manually`
    );
  }
  const primersRefreshed = refreshPrimers(cfg.repoPath, prop.proposal.entry);
  return {
    applied: 1,
    written: report.written,
    superseded: report.superseded,
    primersRefreshed,
    path
  };
}
var confirmedFor;
var init_memory_approve = __esm({
  "src/commands/memory-approve.ts"() {
    "use strict";
    init_plugin_config();
    init_apply();
    init_proposal_store();
    init_path_guard();
    init_gate();
    init_evidence_time();
    confirmedFor = (id, values = []) => values.flatMap((v) => {
      const at = v.lastIndexOf("=");
      return at < 0 ? [v] : v.slice(0, at) === id ? [v.slice(at + 1)] : [];
    });
  }
});

// src/commands/memory-reject.ts
var memory_reject_exports = {};
__export(memory_reject_exports, {
  memoryRejectCmd: () => memoryRejectCmd
});
async function memoryRejectCmd(opts) {
  if (!opts.id) throw new Error("memory-reject: --id <targetKey> is required");
  const cfg = readPluginConfig();
  const prop = readProposal(cfg.repoPath, opts.id);
  if (!prop) {
    throw new Error(`memory-reject: no pending proposal for "${opts.id}"`);
  }
  const path = deleteProposal(cfg.repoPath, prop.targetKey);
  if (!path) {
    throw new Error(`memory-reject: proposal "${prop.targetKey}" could not be removed from the queue`);
  }
  return { rejected: 1, path };
}
var init_memory_reject = __esm({
  "src/commands/memory-reject.ts"() {
    "use strict";
    init_plugin_config();
    init_proposal_store();
  }
});

// src/_shared/digest/manifest.ts
function extractManifest(messages, messageLineOffsets) {
  const tools_used = {};
  const commits = [];
  const filesSeen = /* @__PURE__ */ new Set();
  const files_touched = [];
  const candidate_decisions = [];
  let user_turns = 0;
  let assistant_turns = 0;
  for (let i2 = 0; i2 < messages.length; i2++) {
    const m = messages[i2];
    const line3 = messageLineOffsets[i2] ?? 0;
    if (m.role === "user") user_turns++;
    else if (m.role === "assistant") assistant_turns++;
    if (m.role === "user" && m.text && DECISION_RE.test(m.text) && candidate_decisions.length < DECISIONS_CAP) {
      candidate_decisions.push({ line: line3, preview: previewOf(m.text, 100) });
    }
    for (const b2 of m.contentBlocks ?? []) {
      if (b2.type !== "tool_use") continue;
      tools_used[b2.name] = (tools_used[b2.name] ?? 0) + 1;
      const filePaths = FILE_TOOLS.has(b2.name) ? [readFilePath(b2)].filter((path) => path !== null) : b2.name === "apply_patch" ? readPatchPaths(b2) : [];
      for (const fp of filePaths) {
        if (!filesSeen.has(fp) && files_touched.length < FILES_CAP) {
          filesSeen.add(fp);
          files_touched.push(fp);
        }
      }
      if (SHELL_TOOLS.has(b2.name) && commits.length < COMMITS_CAP) {
        const cmd = readShellCommand(b2);
        if (cmd) {
          const c3 = parseCommit(cmd);
          if (c3) commits.push({ ...c3, line: line3 });
          else {
            const t2 = parseTag(cmd);
            if (t2) commits.push({ ...t2, line: line3 });
          }
        }
      }
    }
  }
  return {
    user_turns,
    assistant_turns,
    tools_used,
    commits,
    files_touched,
    candidate_decisions
  };
}
function readFilePath(b2) {
  const input = b2.input;
  if (!input || typeof input !== "object") return null;
  return typeof input.file_path === "string" ? input.file_path : null;
}
function readShellCommand(b2) {
  const input = b2.input;
  if (!input || typeof input !== "object") return null;
  return commandText(input.command) ?? commandText(input.cmd);
}
function commandText(value) {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return null;
  const parts = value.filter((part) => typeof part === "string");
  if (parts.length === 0) return null;
  const executable2 = parts[0].split(/[/\\]/).pop().toLowerCase();
  if (["sh", "bash", "zsh", "fish", "pwsh", "powershell", "powershell.exe", "cmd", "cmd.exe"].includes(executable2)) {
    const commandFlag = parts.findIndex(
      (part, index) => index > 0 && (/^-[a-z]*c[a-z]*$/i.test(part) || /^--?command$/i.test(part) || /^\/c$/i.test(part))
    );
    if (commandFlag >= 0 && parts[commandFlag + 1]) return parts[commandFlag + 1];
  }
  return parts.map(formatArg).join(" ");
}
function formatArg(value) {
  if (/^[A-Za-z0-9_./:@%+=,-]+$/.test(value)) return value;
  return JSON.stringify(value);
}
function readPatchPaths(b2) {
  const input = b2.input;
  if (!input || typeof input !== "object" || typeof input.patch !== "string") return [];
  return [...input.patch.matchAll(/^\*\*\* (?:(?:Add|Update|Delete) File:|Move to:) (.+)$/gm)].map((match) => match[1].trim()).filter(Boolean);
}
function parseCommit(cmd) {
  const h2 = cmd.match(GIT_COMMIT_HEREDOC_RE);
  if (h2) {
    const body = (h2[2] ?? "").trim();
    const firstLine = body.split("\n", 1)[0].trim();
    return firstLine ? { sha: "", msg: firstLine } : null;
  }
  const m = cmd.match(GIT_COMMIT_RE);
  if (!m) return null;
  const msg = (m[1] ?? m[2] ?? m[3] ?? "").trim();
  return msg ? { sha: "", msg } : null;
}
function parseTag(cmd) {
  const m = cmd.match(GIT_TAG_RE);
  if (!m) return null;
  const tag = m[1];
  const msg = (m[2] ?? m[3] ?? "").trim();
  return { sha: tag, msg: msg || `tag ${tag}` };
}
function previewOf(text2, max) {
  const collapsed = text2.replace(/\s+/g, " ").trim();
  return collapsed.length > max ? collapsed.slice(0, max - 1) + "\u2026" : collapsed;
}
var FILES_CAP, COMMITS_CAP, DECISIONS_CAP, DECISION_RE, GIT_COMMIT_RE, GIT_COMMIT_HEREDOC_RE, GIT_TAG_RE, FILE_TOOLS, SHELL_TOOLS;
var init_manifest = __esm({
  "src/_shared/digest/manifest.ts"() {
    "use strict";
    FILES_CAP = 200;
    COMMITS_CAP = 100;
    DECISIONS_CAP = 20;
    DECISION_RE = /(我决定|我们决定|最后采用|最后用|let'?s go with|decided to|going with|ok merged|merged it|ship it as)/i;
    GIT_COMMIT_RE = /\bgit\s+commit\b[^\n]*?-m\s+(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|(\S+))/;
    GIT_COMMIT_HEREDOC_RE = /\bgit\s+commit\b[^\n]*?-m\s+"\$\(cat\s+<<\s*'?(\w+)'?[\r\n]+([\s\S]*?)[\r\n]+\1\s*\)"/;
    GIT_TAG_RE = /\bgit\s+tag\b(?:[^\n]*?-(?:a|s)\s+)?\s*(v[\w.\-+]+)(?:[^\n]*?-m\s+(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'))?/;
    FILE_TOOLS = /* @__PURE__ */ new Set(["Read", "Edit", "Write", "MultiEdit", "NotebookEdit"]);
    SHELL_TOOLS = /* @__PURE__ */ new Set(["Bash", "exec", "exec_command", "local_shell"]);
  }
});

// src/_shared/digest/toc.ts
function buildTocEntries(messages, messageLineOffsets) {
  const out = [];
  for (let i2 = 0; i2 < messages.length; i2++) {
    const m = messages[i2];
    const markers = computeMarkers(m);
    if (!markers) continue;
    out.push({
      turn: i2 + 1,
      timestamp: m.timestamp ?? "",
      markers,
      preview: computePreview(m),
      line: messageLineOffsets[i2] ?? 0
    });
  }
  return out;
}
function computeMarkers(m) {
  const marks = [];
  if (m.role === "user" && m.text && m.text.length >= USER_TEXT_MIN) {
    marks.push("\u{1F9D1}");
  }
  if (m.role === "assistant") {
    let hasEdit = false;
    let hasCommit = false;
    for (const b2 of m.contentBlocks ?? []) {
      if (b2.type !== "tool_use") continue;
      if (EDIT_TOOLS.has(b2.name)) hasEdit = true;
      if (SHELL_TOOLS2.has(b2.name)) {
        const cmd = readCommand(b2);
        if (cmd && GIT_NOTEWORTHY_RE.test(cmd)) hasCommit = true;
      }
    }
    if (hasCommit) marks.push("\u{1F4BE}");
    if (hasEdit) marks.push("\u270F\uFE0F");
    if (m.text && m.text.length >= ASSISTANT_TEXT_MIN && !hasEdit && !hasCommit) {
      marks.push("\u{1F916}");
    }
  }
  return marks.join("");
}
function computePreview(m) {
  if (m.text) return previewOf2(m.text, 100);
  const actions = [];
  for (const b2 of m.contentBlocks ?? []) {
    if (b2.type !== "tool_use") continue;
    if (EDIT_TOOLS.has(b2.name)) {
      const fp = readEditPath(b2);
      if (fp) actions.push(`${b2.name} ${fp}`);
      else actions.push(b2.name);
    } else if (SHELL_TOOLS2.has(b2.name)) {
      const cmd = readCommand(b2);
      if (cmd) {
        const firstLine = cmd.split("\n", 1)[0].trim();
        actions.push(firstLine);
      }
    }
    if (actions.length >= 2) break;
  }
  return previewOf2(actions.join(" \xB7 "), 100);
}
function readCommand(b2) {
  const input = b2.input;
  if (!input || typeof input !== "object") return null;
  return commandText2(input.command) ?? commandText2(input.cmd);
}
function commandText2(value) {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return null;
  const parts = value.filter((part) => typeof part === "string");
  if (parts.length === 0) return null;
  const executable2 = parts[0].split(/[/\\]/).pop().toLowerCase();
  if (["sh", "bash", "zsh", "fish", "pwsh", "powershell", "powershell.exe", "cmd", "cmd.exe"].includes(executable2)) {
    const commandFlag = parts.findIndex(
      (part, index) => index > 0 && (/^-[a-z]*c[a-z]*$/i.test(part) || /^--?command$/i.test(part) || /^\/c$/i.test(part))
    );
    if (commandFlag >= 0 && parts[commandFlag + 1]) return parts[commandFlag + 1];
  }
  return parts.map(formatArg2).join(" ");
}
function formatArg2(value) {
  if (/^[A-Za-z0-9_./:@%+=,-]+$/.test(value)) return value;
  return JSON.stringify(value);
}
function readEditPath(b2) {
  const input = b2.input;
  if (!input || typeof input !== "object") return null;
  if (typeof input.file_path === "string") return input.file_path;
  if (typeof input.patch !== "string") return null;
  return input.patch.match(/^\*\*\* (?:(?:Add|Update|Delete) File:|Move to:) (.+)$/m)?.[1]?.trim() ?? null;
}
function previewOf2(text2, max) {
  const collapsed = text2.replace(/\s+/g, " ").trim();
  return collapsed.length > max ? collapsed.slice(0, max - 1) + "\u2026" : collapsed;
}
function renderTocMarkdown(entries) {
  if (entries.length === 0) return "";
  const header = `# Table of Contents

Importance-based \u2014 real user turns (\u2265${USER_TEXT_MIN} chars), file edits, commits, and substantive assistant replies. Tool-result-only turns omitted.

| # | Time | Marker | Preview | Line |
|---|------|--------|---------|------|`;
  const rows = entries.map((e) => {
    const time = e.timestamp ? e.timestamp.slice(5, 16).replace("T", " ") : "\u2014";
    const preview = escapeTableCell(e.preview);
    return `| ${e.turn} | ${time} | ${e.markers} | ${preview} | \u2192L${e.line} |`;
  });
  return [header, ...rows].join("\n");
}
function escapeTableCell(s) {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}
var USER_TEXT_MIN, ASSISTANT_TEXT_MIN, GIT_NOTEWORTHY_RE, EDIT_TOOLS, SHELL_TOOLS2;
var init_toc = __esm({
  "src/_shared/digest/toc.ts"() {
    "use strict";
    USER_TEXT_MIN = 50;
    ASSISTANT_TEXT_MIN = 200;
    GIT_NOTEWORTHY_RE = /\bgit\s+(commit|tag)\b/;
    EDIT_TOOLS = /* @__PURE__ */ new Set(["Edit", "Write", "MultiEdit", "NotebookEdit", "apply_patch"]);
    SHELL_TOOLS2 = /* @__PURE__ */ new Set(["Bash", "exec", "exec_command", "local_shell"]);
  }
});

// src/spool/writer.ts
import { lstatSync as lstatSync4, mkdirSync as mkdirSync13, readdirSync as readdirSync7, realpathSync as realpathSync4, writeFileSync as writeFileSync15 } from "node:fs";
import { basename as basename2, join as join29 } from "node:path";
function memariumMarker(kind, edge) {
  return `<!-- memarium:${kind}:${edge} -->`;
}
function collapseMemariumFrames(text2) {
  if (!text2.includes("<!-- memarium:")) return text2;
  const out = [];
  let open = null;
  for (const line3 of text2.split("\n")) {
    const m = MARKER_LINE.exec(line3);
    if (m && m[2] === "end" && open?.kind === m[1]) {
      out.splice(open.at, out.length - open.at, `[memarium ${m[1]} omitted]`);
      open = null;
      continue;
    }
    if (m) open = m[2] === "start" ? { kind: m[1], at: out.length } : null;
    out.push(line3);
  }
  return out.join("\n");
}
function writeSession(repoRoot, s, opts = {}) {
  const date = s.startedAt.slice(0, 10);
  const dirRel = ["raw_sessions", s.tool, s.project, date].join("/");
  const absDir = join29(repoRoot, "raw_sessions", s.tool, s.project, date);
  mkdirSync13(absDir, { recursive: true });
  const storageId = s.tool === "codex" ? safeStorageId(s.sessionId) : s.shortId;
  const base2 = `${s.nameSlug}__${storageId}`;
  const fileName = `${base2}.md`;
  const mdRel = `${dirRel}/${fileName}`;
  const includeReasoning = opts.includeReasoning ?? true;
  const fullToolResults = opts.fullToolResults ?? process.env.MEMARIUM_FULL_TOOL_RESULTS === "1";
  writeFileSync15(
    join29(absDir, fileName),
    renderMarkdown(s, { includeReasoning, fullToolResults })
  );
  const storedParts = [];
  let parent = repoRoot;
  for (const part of mdRel.split("/")) {
    const abs = join29(parent, part);
    storedParts.push(storedEntryName(parent, part));
    parent = abs;
  }
  return { md: storedParts.join("/") };
}
function storedEntryName(parent, requested) {
  const abs = join29(parent, requested);
  const identity = lstatSync4(abs, { bigint: true });
  if (!identity.isSymbolicLink()) return basename2(realpathSync4.native(abs));
  const names = readdirSync7(parent);
  if (names.includes(requested)) return requested;
  const aliases = names.filter((name) => {
    try {
      const candidate = lstatSync4(join29(parent, name), { bigint: true });
      return candidate.dev === identity.dev && candidate.ino === identity.ino;
    } catch {
      return false;
    }
  });
  const sameCaseFold = aliases.filter((name) => name.toLowerCase() === requested.toLowerCase());
  if (sameCaseFold.length === 1) return sameCaseFold[0];
  if (aliases.length === 1) return aliases[0];
  throw new Error(`Cannot determine symlink entry spelling: ${abs}`);
}
function safeStorageId(sessionId) {
  return sessionId.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
function renderMarkdown(s, ctx) {
  const renderedPerMessage = [];
  for (const m of s.messages) {
    const md = renderMessageBlock(m, ctx);
    if (!md) continue;
    renderedPerMessage.push({ md, src: m });
  }
  const bodyParts = [];
  const messageLineOffsetsRelative = [];
  let currentLine = 1;
  for (let i2 = 0; i2 < renderedPerMessage.length; i2++) {
    messageLineOffsetsRelative.push(currentLine);
    const md = renderedPerMessage[i2].md;
    bodyParts.push(md);
    if (i2 < renderedPerMessage.length - 1) {
      currentLine += md.split("\n").length + 1;
    }
  }
  const body = bodyParts.join("\n\n");
  const renderedMessages = renderedPerMessage.map((r2) => r2.src);
  const manifestRel = extractManifest(renderedMessages, messageLineOffsetsRelative);
  const tocRel = buildTocEntries(renderedMessages, messageLineOffsetsRelative);
  const tocMdRel = renderTocMarkdown(tocRel);
  const frontmatterRel = renderFrontmatter(s, manifestRel);
  const tocSection = tocMdRel ? `

${tocMdRel}` : "";
  const prefixRel = frontmatterRel + tocSection + "\n\n";
  const prefixLineCount = prefixRel.split("\n").length - 1;
  const manifest = patchManifestLines(manifestRel, prefixLineCount);
  const toc = tocRel.map((e) => ({ ...e, line: e.line + prefixLineCount }));
  const frontmatter = renderFrontmatter(s, manifest);
  const tocMd = renderTocMarkdown(toc);
  return [frontmatter, tocMd, body].filter(Boolean).join("\n\n");
}
function patchManifestLines(m, offset) {
  return {
    ...m,
    commits: m.commits.map((c3) => ({ ...c3, line: c3.line + offset })),
    candidate_decisions: m.candidate_decisions.map((d) => ({ ...d, line: d.line + offset }))
  };
}
function renderFrontmatter(s, m) {
  const lines = [
    "---",
    `sessionId: ${s.sessionId}`,
    `tool: ${s.tool}`,
    `project: ${s.project}`,
    `projectRaw: ${s.projectRaw}`,
    `startedAt: ${s.startedAt}`,
    `endedAt: ${s.endedAt}`,
    `displayName: ${yamlSafeString(s.displayName)}`,
    `manifest_version: 1`,
    `user_turns: ${m.user_turns}`,
    `assistant_turns: ${m.assistant_turns}`,
    ...renderToolsUsed(m.tools_used),
    ...renderCommits(m.commits),
    ...renderFilesTouched(m.files_touched),
    ...renderCandidateDecisions(m.candidate_decisions),
    "---"
  ];
  return lines.join("\n");
}
function renderToolsUsed(t2) {
  const entries = Object.entries(t2).sort((a, b2) => b2[1] - a[1]);
  if (entries.length === 0) return ["tools_used: {}"];
  return ["tools_used:", ...entries.map(([k2, v]) => `  ${yamlSafeKey(k2)}: ${v}`)];
}
function renderCommits(commits) {
  if (commits.length === 0) return ["commits: []"];
  return [
    "commits:",
    ...commits.map((c3) => `  - { sha: ${yamlSafeString(c3.sha)}, msg: ${yamlSafeString(c3.msg)}, line: ${c3.line} }`)
  ];
}
function renderFilesTouched(files) {
  if (files.length === 0) return ["files_touched: []"];
  return [
    "files_touched:",
    ...files.map((f) => `  - ${yamlSafeString(f)}`)
  ];
}
function renderCandidateDecisions(decisions) {
  if (decisions.length === 0) return ["candidate_decisions: []"];
  return [
    "candidate_decisions:",
    ...decisions.map((d) => `  - { line: ${d.line}, preview: ${yamlSafeString(d.preview)} }`)
  ];
}
function yamlSafeString(s) {
  if (/^[A-Za-z0-9_一-鿿　-〿 -]+$/.test(s) && s === s.trim()) return s;
  const escaped = s.replace(/'/g, "''");
  return `'${escaped}'`;
}
function yamlSafeKey(s) {
  if (/^[A-Za-z0-9_-]+$/.test(s)) return s;
  return `'${s.replace(/'/g, "''")}'`;
}
function renderMessageBlock(m, ctx) {
  const heading = m.role === "user" ? "## User" : m.role === "assistant" ? "## Assistant" : `## ${m.role}`;
  const ts = m.timestamp ? ` _(${m.timestamp})_` : "";
  const rendered = renderMessageContent(m.contentBlocks, m.text, m.reasoning, ctx);
  if (!rendered.trim()) return "";
  return `${heading}${ts}

${rendered}`;
}
function renderMessageContent(blocks, fallbackText, fallbackReasoning, ctx) {
  if (blocks && blocks.length > 0) {
    const out2 = [];
    for (const b2 of blocks) {
      if (b2.type === "thinking") {
        if (!ctx.includeReasoning) continue;
        out2.push(renderThinking(b2.thinking));
      } else if (b2.type === "text") {
        if (b2.text.trim()) out2.push(collapseMemariumFrames(b2.text));
      } else if (b2.type === "tool_use") {
        out2.push(renderToolUse(b2, ctx));
      } else if (b2.type === "tool_result") {
        out2.push(renderToolResult(b2, ctx));
      }
    }
    return out2.join("\n\n");
  }
  const out = [];
  if (ctx.includeReasoning && fallbackReasoning) {
    out.push(renderThinking(fallbackReasoning));
  }
  if (fallbackText) out.push(collapseMemariumFrames(fallbackText));
  return out.join("\n\n");
}
function renderThinking(text2) {
  const quoted = text2.split("\n").map((l) => `> ${l}`).join("\n");
  return `> \u{1F4AD} _thinking_
${quoted}`;
}
function renderToolUse(b2, ctx) {
  const inputStr = JSON.stringify(b2.input, null, 2);
  const truncated = ctx.fullToolResults ? inputStr : maybeTruncate(inputStr, "input");
  return `### \u{1F527} tool_use: ${b2.name}

\`\`\`json
${truncated}
\`\`\``;
}
function renderToolResult(b2, ctx) {
  const content = collapseMemariumFrames(b2.content);
  const truncated = ctx.fullToolResults ? content : maybeTruncate(content, "output");
  return `### \u2705 tool_result

\`\`\`
${truncated}
\`\`\``;
}
function maybeTruncate(s, kind) {
  if (Buffer.byteLength(s, "utf8") <= TRUNCATE_THRESHOLD_BYTES) return s;
  const lines = s.split("\n");
  if (lines.length <= 50) {
    const head2 = s.slice(0, 4e3);
    const tail2 = s.slice(-1e3);
    return `${head2}

[... truncated: ${(Buffer.byteLength(s, "utf8") / 1024).toFixed(1)} KB total, showing first 4000 + last 1000 chars ...]

${tail2}`;
  }
  const head = lines.slice(0, 30).join("\n");
  const tail = lines.slice(-10).join("\n");
  const omitted = lines.length - 40;
  const sizeKb = (Buffer.byteLength(s, "utf8") / 1024).toFixed(1);
  return `${head}

[... truncated: ${sizeKb} KB ${kind}, omitting ${omitted} middle lines ...]

${tail}`;
}
var TRUNCATE_THRESHOLD_BYTES, MARKER_LINE;
var init_writer = __esm({
  "src/spool/writer.ts"() {
    "use strict";
    init_manifest();
    init_toc();
    TRUNCATE_THRESHOLD_BYTES = 20 * 1024;
    MARKER_LINE = /^(?:[ \t]*"\w+": ")?<!-- memarium:(primer|recall):(start|end) -->(?:",?)?[ \t]*\r?$/;
  }
});

// src/commands/recall.ts
var recall_exports = {};
__export(recall_exports, {
  buildRecallPayload: () => buildRecallPayload,
  recallCmd: () => recallCmd
});
function buildRecallPayload(opts = {}) {
  const cfg = readPluginConfig();
  let projectFilter = opts.project?.trim() || null;
  let cwdUnresolved = false;
  if (!projectFilter && !opts.all && opts.cwd) {
    projectFilter = resolveProjectFromCwd(opts.cwd, cfg.repoPath);
    if (!projectFilter) cwdUnresolved = true;
  }
  const view2 = resolveMemoryView(cfg.repoPath);
  const entries = Object.values(view2.entries);
  const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  overlayUsage(entries, loadUsage(cfg.repoPath));
  const query = (opts.q ?? "").trim();
  const sessionTimes = loadSessionTimes(cfg.repoPath);
  const scoreQuery = { project: projectFilter, text: query, type: null, now: now2, sessionTimes };
  const scored = scoreMemories(entries, scoreQuery);
  const coldStorage = cwdUnresolved ? [] : runColdPass({ entries: view2.entries, scored, query: scoreQuery, sources: view2.sources });
  const limit = opts.limit && opts.limit > 0 ? opts.limit : DEFAULT_LIMIT;
  const hits = scored.slice(0, limit).map((s) => ({
    id: s.entry.id,
    type: s.entry.type,
    title: s.entry.title,
    summary: s.entry.summary,
    score: s.score,
    whyRecalled: s.whyRecalled,
    path: resolveEntryAbsPath(view2, s.entry.id),
    updatedAt: s.entry.updatedAt,
    entities: s.entry.entities,
    ...Array.isArray(s.entry.evidence) && s.entry.evidence.length > 0 ? {
      evidence: s.entry.evidence,
      evidenceCommand: isSafeMemoryId(s.entry.id) ? `memory-evidence --id '${s.entry.id}'` : null
    } : {},
    source: view2.sources[s.entry.id] ?? "local"
  }));
  const payload = {
    stage: "stage-1-ranked",
    project: projectFilter,
    query,
    repoPath: cfg.repoPath,
    entries: hits,
    coldStorage,
    meta: {
      total: scored.length,
      returned: hits.length,
      ...cwdUnresolved ? { cwdUnresolved: true } : {},
      nextStep: hits.length > 0 ? "Read the top 1\u20135 entry.path with the Read tool for full bodies (episodes carry the arc)." : cwdUnresolved ? "cwd didn't resolve to a synced project \u2014 pass --project <slug> or --all." : coldStorage.length > 0 ? renderColdNextStep(coldStorage) : "No memory yet for this project. Run /memarium to digest sessions."
    }
  };
  if (!query && projectFilter) {
    const primer = renderPrimer(projectFilter, entries, { sessionTimes });
    if (primer.trim()) payload.primer = primer;
  }
  return payload;
}
async function recallCmd(opts) {
  const payload = buildRecallPayload(opts);
  const start = memariumMarker("recall", "start"), end = memariumMarker("recall", "end");
  process.stdout.write(JSON.stringify({ memarium: start, ...payload, memariumEnd: end }, null, 2) + "\n");
  const hints = renderColdHints(payload.coldStorage);
  if (hints.length > 0) for (const line3 of [start, ...hints, end]) console.error(line3);
  if (payload.query !== "") {
    try {
      const bumpIds = usedIds(
        payload.entries.filter((h2) => Number.isFinite(h2.score) && isContentHitReason(h2.whyRecalled)),
        payload.query,
        BUMP_TOP_N2
      );
      const now2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      bumpUsage(payload.repoPath, bumpIds, now2);
    } catch {
    }
  }
}
var DEFAULT_LIMIT, BUMP_TOP_N2;
var init_recall = __esm({
  "src/commands/recall.ts"() {
    "use strict";
    init_plugin_config();
    init_evidence_time();
    init_project_resolve();
    init_source_resolver();
    init_score();
    init_usage_store();
    init_primer();
    init_writer();
    init_cold_pass();
    init_gate();
    DEFAULT_LIMIT = 25;
    BUMP_TOP_N2 = 5;
  }
});

// src/commands/memory-evidence.ts
var memory_evidence_exports = {};
__export(memory_evidence_exports, {
  MAX_EXCERPT_LINES: () => MAX_EXCERPT_LINES,
  buildEvidenceReport: () => buildEvidenceReport,
  memoryEvidenceCmd: () => memoryEvidenceCmd
});
import { existsSync as existsSync26, readFileSync as readFileSync26, realpathSync as realpathSync5 } from "node:fs";
import { isAbsolute, join as join30, resolve as resolve11, sep as sep8 } from "node:path";
function rowsOf(read) {
  try {
    const entries = read()?.entries;
    return entries && typeof entries === "object" ? entries : {};
  } catch {
    return {};
  }
}
function sessionTrees(repoPath) {
  const trees = [{ root: repoPath, rows: rowsOf(() => loadIndex(repoPath)) }];
  const overlay = aggregatedOverlayPath();
  const file = join30(overlay, AGGREGATED_SESSION_INDEX_REL);
  if (resolve11(overlay) !== resolve11(repoPath) && existsSync26(file)) {
    trees.push({ root: overlay, rows: rowsOf(() => JSON.parse(readFileSync26(file, "utf8"))) });
  }
  return trees;
}
function readSource(trees, key) {
  for (const t2 of trees) {
    const row = Object.hasOwn(t2.rows, key) ? t2.rows[key] : null;
    const raw = row?.relativePath;
    const rel = typeof raw === "string" ? raw.replace(/\.raw\.json(?:\.enc)?$/, ".md") : "";
    if (!rel.endsWith(".md") || isAbsolute(rel)) continue;
    try {
      const real = realpathSync5(join30(t2.root, rel));
      if (!real.startsWith(join30(realpathSync5(t2.root), "raw_sessions") + sep8)) continue;
      const text2 = readFileSync26(real, "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "");
      return { path: rel.replace(/\\/g, "/"), lines: text2.split("\n") };
    } catch {
    }
  }
  return null;
}
function resolveAnchor(trees, anchor) {
  const item = { anchor, status: "invalid-anchor", path: null, startLine: null, endLine: null, truncated: false, excerpt: null };
  const m = ANCHOR.exec(anchor.trim());
  const start = m ? Number(m[2]) : 0;
  const end = m?.[3] !== void 0 ? Number(m[3]) : start;
  if (!m || start < 1 || end < start) return item;
  item.startLine = start;
  item.endLine = end;
  const src = readSource(trees, m[1]);
  if (!src) return { ...item, status: "source-missing" };
  item.path = src.path;
  const total = src.lines.length;
  if (start > total) return { ...item, status: "lines-out-of-range" };
  const last2 = Math.min(end, total, start + MAX_EXCERPT_LINES - 1);
  const width = String(last2).length;
  return {
    ...item,
    status: end > total ? "lines-out-of-range" : "ok",
    endLine: last2,
    truncated: last2 < Math.min(end, total),
    excerpt: src.lines.slice(start - 1, last2).map((l, i2) => `${String(start + i2).padStart(width)}  ${l}`).join("\n")
  };
}
function buildEvidenceReport(id) {
  const cfg = readPluginConfig();
  const view2 = resolveMemoryView(cfg.repoPath);
  const entry = Object.hasOwn(view2.entries, id) ? view2.entries[id] : void 0;
  if (!entry) throw new Error(`memory-evidence: no memory with id ${JSON.stringify(id)}`);
  const anchors = Array.isArray(entry.evidence) ? entry.evidence.filter((a) => typeof a === "string") : [];
  const trees = anchors.length > 0 ? sessionTrees(cfg.repoPath) : [];
  return { id, title: String(entry.title ?? ""), evidence: anchors.map((a) => resolveAnchor(trees, a)) };
}
function memoryEvidenceCmd(opts) {
  const report = buildEvidenceReport(opts.id);
  const start = memariumMarker("recall", "start"), end = memariumMarker("recall", "end");
  if (opts.json) {
    process.stdout.write(JSON.stringify({ memarium: start, ...report, memariumEnd: end }, null, 2) + "\n");
    return;
  }
  const out = [start, `${report.id} \u2014 ${report.title}`];
  if (report.evidence.length === 0) out.push("(no evidence anchors recorded for this memory)");
  for (const e of report.evidence) {
    out.push(`[${e.status.replace(/-/g, " ")}] ${e.anchor}${e.path ? ` \u2192 ${e.path}` : ""}`);
    if (e.excerpt !== null) out.push(e.excerpt);
    if (e.truncated) out.push(`\u2026 truncated to ${MAX_EXCERPT_LINES} lines`);
  }
  out.push(end);
  process.stdout.write(out.join("\n") + "\n");
}
var MAX_EXCERPT_LINES, ANCHOR;
var init_memory_evidence = __esm({
  "src/commands/memory-evidence.ts"() {
    "use strict";
    init_plugin_config();
    init_index_store();
    init_evidence_time();
    init_source_resolver();
    init_writer();
    MAX_EXCERPT_LINES = 60;
    ANCHOR = /^([a-z]+:[^#\s]+)#L(\d+)(?:-L(\d+))?$/;
  }
});

// src/spool/plugin-state.ts
import { existsSync as existsSync27, mkdirSync as mkdirSync14, readFileSync as readFileSync27, writeFileSync as writeFileSync16 } from "node:fs";
import { dirname as dirname8, join as join31 } from "node:path";
function statePath() {
  return join31(memariumHome(), ".plugin-state.json");
}
function loadState() {
  const p2 = statePath();
  if (!existsSync27(p2)) return {};
  try {
    return JSON.parse(readFileSync27(p2, "utf8"));
  } catch {
    return {};
  }
}
function saveState(state) {
  const p2 = statePath();
  mkdirSync14(dirname8(p2), { recursive: true });
  writeFileSync16(p2, JSON.stringify(state, null, 2) + "\n");
}
var init_plugin_state = __esm({
  "src/spool/plugin-state.ts"() {
    "use strict";
    init_memarium_home();
  }
});

// src/commands/first-run.ts
var first_run_exports = {};
__export(first_run_exports, {
  firstRunCmd: () => firstRunCmd
});
import { execFileSync } from "node:child_process";
async function firstRunCmd() {
  const state = loadState();
  if (state.firstRunNudgeShown) return;
  const npmCliInstalled = isNpmMemariumOnPath();
  if (!npmCliInstalled) {
    console.log("memarium plugin: digest + recall ready.");
    console.log("For cross-device session sync, install the optional memarium npm CLI:");
    console.log("    npm i -g memarium");
    console.log("(See https://github.com/june9593/memarium for details.)");
  }
  saveState({ ...state, firstRunNudgeShown: true });
}
function isNpmMemariumOnPath() {
  try {
    execFileSync("/bin/sh", ["-c", "command -v memarium >/dev/null 2>&1"], {
      stdio: "ignore"
    });
    return true;
  } catch {
    return false;
  }
}
var init_first_run = __esm({
  "src/commands/first-run.ts"() {
    "use strict";
    init_plugin_state();
  }
});

// src/spool/ensure-dir.ts
import { mkdirSync as mkdirSync15, existsSync as existsSync28 } from "node:fs";
import { join as join32 } from "node:path";
function ensureSpoolDir() {
  const spoolRoot = join32(memariumHome(), "session-repo");
  const created = !existsSync28(spoolRoot);
  const rawSessionsDir = join32(spoolRoot, "raw_sessions");
  mkdirSync15(rawSessionsDir, { recursive: true });
  return { spoolRoot, rawSessionsDir, created };
}
var init_ensure_dir = __esm({
  "src/spool/ensure-dir.ts"() {
    "use strict";
    init_memarium_home();
  }
});

// src/_shared/content-project-inference.ts
import { readdirSync as readdirSync8 } from "node:fs";
import { homedir as homedir4 } from "node:os";
import { join as join33 } from "node:path";
function decodeProjectDirName(name) {
  if (!name.startsWith("-")) return name;
  return "/" + name.slice(1).replace(/-/g, "/");
}
function listKnownProjectRoots(projectsDir = join33(homedir4(), ".claude", "projects")) {
  let entries;
  try {
    entries = readdirSync8(projectsDir);
  } catch {
    return [];
  }
  const out = entries.map((name) => ({ path: decodeProjectDirName(name) }));
  out.sort((a, b2) => b2.path.length - a.path.length);
  return out;
}
function pathToProjectSlug(absPath, roots) {
  if (!absPath || !absPath.startsWith("/")) return null;
  for (const r2 of roots) {
    if (absPath === r2.path || absPath.startsWith(r2.path + "/")) return cachedProjectSlug(r2.path);
  }
  const lastSlash = absPath.lastIndexOf("/");
  if (lastSlash <= 0) return null;
  const dir = absPath.slice(0, lastSlash);
  if (dir.startsWith("/tmp/") || dir.startsWith("/private/tmp/") || dir.startsWith("/etc") || dir.startsWith("/usr") || dir.startsWith("/var") || dir.startsWith("/System") || dir.startsWith("/opt")) return null;
  const slug = cachedProjectSlug(dir);
  if (slug === "home" || slug === "root") return null;
  return slug;
}
function extractPathsFromMessages(messages) {
  const out = [];
  for (const m of messages) {
    const raw = m.raw;
    const content = raw?.message?.content;
    if (!Array.isArray(content)) continue;
    const seen = /* @__PURE__ */ new Set();
    for (const block of content) {
      if (!block || typeof block !== "object") continue;
      const b2 = block;
      if (b2.type !== "tool_use") continue;
      const inp = b2.input ?? {};
      const name = b2.name ?? "";
      if (name === "Read" || name === "Write" || name === "Edit" || name === "NotebookEdit") {
        const fp = inp.file_path ?? inp.notebook_path;
        if (typeof fp === "string" && fp.startsWith("/")) seen.add(fp);
      } else if (name === "Bash") {
        const cmd = inp.command;
        if (typeof cmd === "string") {
          for (const m2 of cmd.matchAll(/\/[A-Za-z0-9._\-/]+(?:\.[A-Za-z0-9]+)?/g)) {
            const p2 = m2[0];
            if (p2.length < 6) continue;
            if (cmd.includes("http://" + p2) || cmd.includes("https://" + p2)) continue;
            seen.add(p2);
          }
        }
      } else if (name === "Glob" || name === "Grep") {
        const pat = inp.path ?? inp.pattern;
        if (typeof pat === "string" && pat.startsWith("/")) seen.add(pat);
      }
    }
    for (const p2 of seen) out.push(p2);
  }
  return out;
}
function inferProjectFromContent(messages, roots = listKnownProjectRoots()) {
  const paths = extractPathsFromMessages(messages);
  const counts = {};
  let totalHits = 0;
  for (const p2 of paths) {
    const slug = pathToProjectSlug(p2, roots);
    if (!slug) continue;
    counts[slug] = (counts[slug] ?? 0) + 1;
    totalHits++;
  }
  if (totalHits < MIN_PATH_HITS) {
    return { inferredProject: null, confidence: 0, totalHits, perProject: counts };
  }
  let topSlug = "";
  let topCount = 0;
  for (const [slug, c3] of Object.entries(counts)) {
    if (c3 > topCount) {
      topCount = c3;
      topSlug = slug;
    }
  }
  const confidence = topCount / totalHits;
  return {
    inferredProject: confidence >= MIN_CONFIDENCE ? topSlug : null,
    confidence,
    totalHits,
    perProject: counts
  };
}
var MIN_CONFIDENCE, MIN_PATH_HITS;
var init_content_project_inference = __esm({
  "src/_shared/content-project-inference.ts"() {
    "use strict";
    init_project_identity();
    MIN_CONFIDENCE = 0.7;
    MIN_PATH_HITS = 5;
  }
});

// src/_shared/sources/claude-code.ts
import { createHash as createHash5 } from "node:crypto";
import { readdirSync as readdirSync9, readFileSync as readFileSync28, statSync as statSync5, existsSync as existsSync29 } from "node:fs";
import { homedir as homedir5 } from "node:os";
import { join as join34, basename as basename3 } from "node:path";
function getRoots() {
  if (cachedRoots === null) cachedRoots = listKnownProjectRoots();
  return cachedRoots;
}
function isMemariumOrTmpProjectDir(name) {
  return name.includes("-memarium-claude-") || name.includes("-memvc-claude-");
}
function parseClaudeJsonl(sourcePath, content) {
  const lines = content.split("\n").filter((l) => l.trim().length > 0);
  const messages = [];
  let sessionId = "";
  let cwd = "";
  let startedAt = "";
  let endedAt = "";
  for (const line3 of lines) {
    let obj;
    try {
      obj = JSON.parse(line3);
    } catch {
      continue;
    }
    if (obj.sessionId && !sessionId) sessionId = obj.sessionId;
    if (obj.cwd && !cwd) cwd = obj.cwd;
    if (obj.type === "user" || obj.type === "assistant") {
      if (obj.isMeta === true) continue;
      const ts = typeof obj.timestamp === "string" ? obj.timestamp : void 0;
      if (ts) {
        if (!startedAt) startedAt = ts;
        endedAt = ts;
      }
      const { text: rawText, reasoning: rawReasoning, contentBlocks } = extractParts(obj.message);
      const text2 = sanitizeMessageText(rawText);
      const reasoning = sanitizeMessageText(rawReasoning);
      const hasToolBlocks = contentBlocks.some(
        (b2) => b2.type === "tool_use" || b2.type === "tool_result"
      );
      if (text2 || reasoning || hasToolBlocks) {
        const msg = {
          role: obj.type === "user" ? "user" : "assistant",
          text: text2,
          timestamp: ts,
          raw: obj,
          contentBlocks
        };
        if (reasoning) msg.reasoning = reasoning;
        messages.push(msg);
      }
    }
  }
  const firstUser = messages.find((m) => m.role === "user")?.text ?? "";
  const { slug, display } = deriveSlug(firstUser);
  const fallbackId = basename3(sourcePath, ".jsonl");
  const finalId = sessionId || fallbackId;
  const shortId = finalId.slice(0, 8);
  const cwdProject = cachedProjectSlug(cwd);
  const inference = inferProjectFromContent(messages, getRoots());
  const useInferred = inference.inferredProject !== null && inference.inferredProject !== cwdProject && inference.confidence >= MIN_CONFIDENCE;
  const project = useInferred ? inference.inferredProject : cwdProject;
  const out = {
    tool: "claude",
    sessionId: finalId,
    shortId,
    project,
    projectRaw: cwd,
    startedAt: startedAt || (/* @__PURE__ */ new Date(0)).toISOString(),
    endedAt: endedAt || (/* @__PURE__ */ new Date(0)).toISOString(),
    nameSlug: slug,
    displayName: display,
    messages,
    sourcePath
  };
  if (useInferred) {
    out.projectInferredFrom = "content";
    out.cwdProject = cwdProject;
  }
  return out;
}
function extractParts(message) {
  if (!message) return { text: "", reasoning: "", contentBlocks: [] };
  const c3 = message.content;
  if (typeof c3 === "string") {
    return {
      text: c3,
      reasoning: "",
      contentBlocks: [{ type: "text", text: c3 }]
    };
  }
  if (!Array.isArray(c3)) return { text: "", reasoning: "", contentBlocks: [] };
  const texts = [];
  const reasonings = [];
  const blocks = [];
  for (const p2 of c3) {
    if (!p2 || typeof p2 !== "object") continue;
    if (p2.type === "text" && typeof p2.text === "string") {
      texts.push(p2.text);
      blocks.push({ type: "text", text: p2.text });
    } else if (p2.type === "thinking" && typeof p2.thinking === "string" && p2.thinking.length > 0) {
      reasonings.push(p2.thinking);
      blocks.push({ type: "thinking", thinking: p2.thinking });
    } else if (p2.type === "tool_use" && typeof p2.name === "string") {
      const block = { type: "tool_use", name: p2.name, input: p2.input ?? {} };
      if (typeof p2.id === "string") block.id = p2.id;
      blocks.push(block);
    } else if (p2.type === "tool_result") {
      let content = "";
      if (typeof p2.content === "string") content = p2.content;
      else if (Array.isArray(p2.content)) {
        content = p2.content.map((part) => typeof part?.text === "string" ? part.text : "").join("");
      }
      const block = { type: "tool_result", content };
      if (typeof p2.tool_use_id === "string") block.toolUseId = p2.tool_use_id;
      blocks.push(block);
    }
  }
  return {
    text: texts.join("\n"),
    reasoning: reasonings.join("\n"),
    contentBlocks: blocks
  };
}
function sanitizeMessageText(text2) {
  if (!text2) return "";
  let s = text2;
  s = s.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "");
  s = s.replace(/<local-command-caveat>[\s\S]*?<\/local-command-caveat>/g, "");
  s = s.replace(/<local-command-stdout>[\s\S]*?<\/local-command-stdout>/g, "");
  s = s.replace(/<command-message>[\s\S]*?<\/command-message>/g, "");
  s = s.replace(/<command-name>[\s\S]*?<\/command-name>/g, "");
  s = s.replace(/<command-args>[\s\S]*?<\/command-args>/g, "");
  s = s.replace(/<task-notification>[\s\S]*?<\/task-notification>/g, "");
  s = s.replace(/\[Request interrupted by user[^\]]*\]/g, "");
  s = s.replace(/(^|\n)Base directory for this skill:[\s\S]*?(?=\n---\n|$)/g, "");
  if (/^\s*API Error:\s/.test(s)) return "";
  s = s.trim();
  if (s.length < 10) return "";
  return s;
}
var cachedRoots, ClaudeCodeAdapter;
var init_claude_code = __esm({
  "src/_shared/sources/claude-code.ts"() {
    "use strict";
    init_slug();
    init_project_identity();
    init_content_project_inference();
    cachedRoots = null;
    ClaudeCodeAdapter = class {
      constructor(root = join34(homedir5(), ".claude", "projects")) {
        this.root = root;
      }
      name = "claude";
      async *discover() {
        if (!existsSync29(this.root)) return;
        const stack = [this.root];
        while (stack.length) {
          const dir = stack.pop();
          let entries;
          try {
            entries = readdirSync9(dir, { withFileTypes: true });
          } catch {
            continue;
          }
          for (const e of entries) {
            const p2 = join34(dir, e.name);
            if (e.isDirectory()) {
              if (dir === this.root && isMemariumOrTmpProjectDir(e.name)) continue;
              if (e.name === "subagents") continue;
              stack.push(p2);
            } else if (e.isFile() && e.name.endsWith(".jsonl")) {
              const st = statSync5(p2);
              const buf = readFileSync28(p2);
              const sha = createHash5("sha256").update(buf).digest("hex");
              yield {
                sourcePath: p2,
                sourceMtimeMs: st.mtimeMs,
                sourceSha256: sha,
                load: async () => parseClaudeJsonl(p2, buf.toString("utf8"))
              };
            }
          }
        }
      }
    };
  }
});

// src/_shared/sources/vscode-copilot.ts
import { createHash as createHash6 } from "node:crypto";
import { readdirSync as readdirSync10, readFileSync as readFileSync29, statSync as statSync6, existsSync as existsSync30 } from "node:fs";
import { homedir as homedir6 } from "node:os";
import { join as join35, basename as basename4 } from "node:path";
function defaultStorageRoot() {
  if (process.platform === "darwin")
    return join35(homedir6(), "Library", "Application Support", "Code", "User", "workspaceStorage");
  if (process.platform === "win32")
    return join35(homedir6(), "AppData", "Roaming", "Code", "User", "workspaceStorage");
  return join35(homedir6(), ".config", "Code", "User", "workspaceStorage");
}
function readWorkspacePath(workspaceJsonPath) {
  if (!existsSync30(workspaceJsonPath)) return "";
  try {
    const obj = JSON.parse(readFileSync29(workspaceJsonPath, "utf8"));
    const u = obj.folder ?? obj.workspace ?? "";
    if (!u) return "";
    return u.startsWith("file://") ? decodeURIComponent(u.slice("file://".length)) : u;
  } catch {
    return "";
  }
}
function parseCopilotJson(sourcePath, content, workspacePath) {
  const obj = JSON.parse(content);
  const fileBase = basename4(sourcePath, ".json");
  const sessionId = fileBase;
  const requests = Array.isArray(obj.requests) ? obj.requests : [];
  const customTitle = typeof obj.customTitle === "string" ? obj.customTitle.trim() : "";
  return buildSessionFromRequests(sourcePath, sessionId, requests, workspacePath, customTitle);
}
function parseCopilotChatSessionsJsonl(sourcePath, content, workspacePath) {
  const fileBase = basename4(sourcePath, ".jsonl");
  let sessionId = fileBase;
  let customTitle = "";
  const turns = [];
  const lines = content.split("\n");
  for (const line3 of lines) {
    const s = line3.trim();
    if (!s) continue;
    let obj;
    try {
      obj = JSON.parse(s);
    } catch {
      continue;
    }
    if (obj?.kind === 0 && obj?.v) {
      if (typeof obj.v.sessionId === "string" && obj.v.sessionId) sessionId = obj.v.sessionId;
      if (typeof obj.v.customTitle === "string") customTitle = obj.v.customTitle.trim();
      if (Array.isArray(obj.v.requests)) {
        for (const r2 of obj.v.requests) turns.push(r2);
      }
      continue;
    }
    if (obj?.kind === 1 && Array.isArray(obj.k) && obj.k.length === 1 && obj.k[0] === "customTitle") {
      customTitle = typeof obj.v === "string" ? obj.v.trim() : "";
      continue;
    }
    if (obj?.kind !== 2 || !Array.isArray(obj.k) || obj.k[0] !== "requests") continue;
    if (obj.k.length === 1 && Array.isArray(obj.v)) {
      for (const r2 of obj.v) turns.push(r2);
    } else if (obj.k.length >= 2 && typeof obj.k[1] === "number") {
      const idx = obj.k[1];
      while (turns.length <= idx) turns.push({});
      if (obj.k.length === 2) {
        turns[idx] = obj.v;
      } else {
        let cur = turns[idx];
        if (cur === void 0 || cur === null) {
          cur = {};
          turns[idx] = cur;
        }
        for (let i2 = 2; i2 < obj.k.length - 1; i2++) {
          const seg = obj.k[i2];
          if (cur[seg] === void 0) cur[seg] = typeof obj.k[i2 + 1] === "number" ? [] : {};
          cur = cur[seg];
        }
        cur[obj.k[obj.k.length - 1]] = obj.v;
      }
    }
  }
  return buildSessionFromRequests(sourcePath, sessionId, turns, workspacePath, customTitle);
}
function buildSessionFromRequests(sourcePath, sessionId, requests, workspacePath, customTitle = "") {
  const messages = [];
  let startedAt = "";
  let endedAt = "";
  for (const r2 of requests) {
    if (!r2) continue;
    const ts = typeof r2.timestamp === "number" ? new Date(r2.timestamp).toISOString() : void 0;
    if (ts) {
      if (!startedAt) startedAt = ts;
      endedAt = ts;
    }
    const userTextRaw = r2?.message?.text;
    if (typeof userTextRaw === "string" && userTextRaw) {
      const userText = sanitizeMessageText(userTextRaw);
      if (userText) messages.push({ role: "user", text: userText, timestamp: ts, raw: r2.message });
    }
    const respParts = Array.isArray(r2.response) ? r2.response : [];
    const { text: rawText, reasoning: rawReasoning, contentBlocks } = extractCopilotResponseParts(respParts);
    const text2 = sanitizeMessageText(rawText);
    const reasoning = sanitizeMessageText(rawReasoning);
    if (text2 || reasoning || contentBlocks.length > 0) {
      const msg = { role: "assistant", text: text2, timestamp: ts, raw: respParts };
      if (reasoning) msg.reasoning = reasoning;
      if (contentBlocks.length > 0) msg.contentBlocks = contentBlocks;
      messages.push(msg);
    }
  }
  const firstUser = messages.find((m) => m.role === "user")?.text ?? "";
  const shortId = sessionId.slice(0, 8);
  const { slug, display } = deriveSlug(customTitle || firstUser || shortId);
  return {
    tool: "copilot",
    sessionId,
    shortId,
    project: cachedProjectSlug(workspacePath),
    projectRaw: workspacePath,
    startedAt: startedAt || (/* @__PURE__ */ new Date(0)).toISOString(),
    endedAt: endedAt || (/* @__PURE__ */ new Date(0)).toISOString(),
    nameSlug: slug,
    displayName: display,
    messages,
    sourcePath
  };
}
function extractCopilotResponseParts(parts) {
  const texts = [];
  const reasonings = [];
  const blocks = [];
  for (const p2 of parts) {
    if (!p2 || typeof p2 !== "object") continue;
    const k2 = p2.kind;
    if (k2 === "markdownContent") {
      const v = typeof p2?.content?.value === "string" ? p2.content.value : "";
      if (v) {
        texts.push(v);
        blocks.push({ type: "text", text: v });
      }
    } else if (k2 === "thinking") {
      const v = typeof p2?.value === "string" ? p2.value : "";
      if (v) {
        reasonings.push(v);
        blocks.push({ type: "thinking", thinking: v });
      }
    } else if (k2 === "toolInvocationSerialized") {
      const toolId = typeof p2?.toolId === "string" ? p2.toolId : "tool";
      const past = p2?.pastTenseMessage?.value;
      const cur = p2?.invocationMessage?.value;
      const label = typeof past === "string" && past || typeof cur === "string" && cur || "";
      const input = p2?.toolSpecificData ?? {};
      const block = { type: "tool_use", name: toolId, input };
      if (typeof p2?.toolCallId === "string") block.id = p2.toolCallId;
      blocks.push(block);
      if (label) blocks.push({ type: "tool_result", content: label });
    }
  }
  return {
    text: texts.join("\n"),
    reasoning: reasonings.join("\n"),
    contentBlocks: blocks
  };
}
function parseCopilotTranscript(sourcePath, content, workspacePath) {
  const fileBase = basename4(sourcePath, ".jsonl");
  let sessionId = fileBase;
  const messages = [];
  let startedAt = "";
  let endedAt = "";
  const lines = content.split("\n");
  for (const line3 of lines) {
    const s = line3.trim();
    if (!s) continue;
    let obj;
    try {
      obj = JSON.parse(s);
    } catch {
      continue;
    }
    const t2 = obj?.type;
    const ts = typeof obj?.timestamp === "string" ? obj.timestamp : void 0;
    if (ts) {
      if (!startedAt) startedAt = ts;
      endedAt = ts;
    }
    if (t2 === "session.start") {
      const sid = obj?.data?.sessionId;
      if (typeof sid === "string" && sid) sessionId = sid;
      continue;
    }
    if (t2 === "user.message") {
      const raw = typeof obj?.data?.content === "string" ? obj.data.content : "";
      const text2 = sanitizeMessageText(raw);
      if (text2) messages.push({ role: "user", text: text2, timestamp: ts, raw: obj });
      continue;
    }
    if (t2 === "assistant.message") {
      const rawText = typeof obj?.data?.content === "string" ? obj.data.content : "";
      const rawReasoning = typeof obj?.data?.reasoningText === "string" ? obj.data.reasoningText : "";
      const text2 = sanitizeMessageText(rawText);
      const reasoning = sanitizeMessageText(rawReasoning);
      if (text2 || reasoning) {
        const msg = { role: "assistant", text: text2, timestamp: ts, raw: obj };
        if (reasoning) msg.reasoning = reasoning;
        messages.push(msg);
      }
      continue;
    }
    if (t2 === "tool.execution_start" || t2 === "tool.execution_complete") {
      continue;
    }
  }
  const firstUser = messages.find((m) => m.role === "user")?.text ?? "";
  const { slug, display } = deriveSlug(firstUser);
  const shortId = sessionId.slice(0, 8);
  return {
    tool: "copilot",
    sessionId,
    shortId,
    project: cachedProjectSlug(workspacePath),
    projectRaw: workspacePath,
    startedAt: startedAt || (/* @__PURE__ */ new Date(0)).toISOString(),
    endedAt: endedAt || (/* @__PURE__ */ new Date(0)).toISOString(),
    nameSlug: slug,
    displayName: display,
    messages,
    sourcePath
  };
}
var COPILOT_CHAT_FINGERPRINT_VERSION, VSCodeCopilotAdapter;
var init_vscode_copilot = __esm({
  "src/_shared/sources/vscode-copilot.ts"() {
    "use strict";
    init_slug();
    init_project_identity();
    init_claude_code();
    COPILOT_CHAT_FINGERPRINT_VERSION = "custom-title-v1";
    VSCodeCopilotAdapter = class {
      constructor(root = defaultStorageRoot()) {
        this.root = root;
      }
      name = "copilot";
      async *discover() {
        if (!existsSync30(this.root)) return;
        let workspaces;
        try {
          workspaces = readdirSync10(this.root, { withFileTypes: true });
        } catch {
          return;
        }
        for (const w of workspaces) {
          if (!w.isDirectory()) continue;
          const wsDir = join35(this.root, w.name);
          const wsPath = readWorkspacePath(join35(wsDir, "workspace.json"));
          const chatDir = join35(wsDir, "chatSessions");
          const chatSessionIds = /* @__PURE__ */ new Set();
          if (existsSync30(chatDir)) {
            let files = [];
            try {
              files = readdirSync10(chatDir, { withFileTypes: true });
            } catch {
              files = [];
            }
            for (const f of files) {
              if (!f.isFile()) continue;
              const isJson = f.name.endsWith(".json");
              const isJsonl = f.name.endsWith(".jsonl");
              if (!isJson && !isJsonl) continue;
              const p2 = join35(chatDir, f.name);
              const st = statSync6(p2);
              if (st.size === 0) continue;
              chatSessionIds.add(basename4(f.name, isJsonl ? ".jsonl" : ".json"));
              const buf = readFileSync29(p2);
              const sha = createHash6("sha256").update(buf).update(`\0${COPILOT_CHAT_FINGERPRINT_VERSION}`).digest("hex");
              yield {
                sourcePath: p2,
                sourceMtimeMs: st.mtimeMs,
                sourceSha256: sha,
                load: async () => isJsonl ? parseCopilotChatSessionsJsonl(p2, buf.toString("utf8"), wsPath) : parseCopilotJson(p2, buf.toString("utf8"), wsPath)
              };
            }
          }
          const transcriptsDir = join35(wsDir, "GitHub.copilot-chat", "transcripts");
          if (existsSync30(transcriptsDir)) {
            let tfiles = [];
            try {
              tfiles = readdirSync10(transcriptsDir, { withFileTypes: true });
            } catch {
              tfiles = [];
            }
            for (const f of tfiles) {
              if (!f.isFile() || !f.name.endsWith(".jsonl")) continue;
              const id = basename4(f.name, ".jsonl");
              if (chatSessionIds.has(id)) continue;
              const p2 = join35(transcriptsDir, f.name);
              const st = statSync6(p2);
              if (st.size === 0) continue;
              const buf = readFileSync29(p2);
              const sha = createHash6("sha256").update(buf).digest("hex");
              yield {
                sourcePath: p2,
                sourceMtimeMs: st.mtimeMs,
                sourceSha256: sha,
                load: async () => parseCopilotTranscript(p2, buf.toString("utf8"), wsPath)
              };
            }
          }
        }
      }
    };
  }
});

// src/_shared/sources/codex.ts
import { createHash as createHash7 } from "node:crypto";
import { existsSync as existsSync31, readFileSync as readFileSync30, readdirSync as readdirSync11, statSync as statSync7 } from "node:fs";
import { homedir as homedir7 } from "node:os";
import { basename as basename5, join as join36, relative as relative5 } from "node:path";
function collectRolloutPaths(root) {
  if (!existsSync31(root)) return [];
  const paths = [];
  const visit = (dir) => {
    let entries;
    try {
      entries = readdirSync11(dir, { withFileTypes: true }).sort((a, b2) => a.name.localeCompare(b2.name));
    } catch {
      return;
    }
    for (const entry of entries) {
      const path = join36(dir, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile() && /^rollout-.*\.jsonl$/.test(entry.name)) paths.push(path);
    }
  };
  visit(root);
  return paths;
}
function readTitleMap(path) {
  const titles = /* @__PURE__ */ new Map();
  if (!existsSync31(path)) return titles;
  let content;
  try {
    content = readFileSync30(path, "utf8");
  } catch {
    return titles;
  }
  for (const line3 of content.split("\n")) {
    if (!line3.trim()) continue;
    try {
      const row = JSON.parse(line3);
      if (typeof row.id === "string" && typeof row.thread_name === "string") {
        titles.set(row.id, row.thread_name);
      }
    } catch {
    }
  }
  return titles;
}
function parseRecords(content) {
  const records = [];
  let index = 0;
  for (const line3 of content.split("\n")) {
    const trimmed2 = line3.trim();
    if (!trimmed2) continue;
    index++;
    try {
      const row = JSON.parse(trimmed2);
      if (!row || typeof row !== "object" || typeof row.type !== "string") continue;
      const payload = row.payload && typeof row.payload === "object" && !Array.isArray(row.payload) ? row.payload : {};
      records.push({
        index,
        timestamp: validTimestamp(row.timestamp),
        type: row.type,
        payload
      });
    } catch {
    }
  }
  return records;
}
function readHeaderFromContent(content) {
  for (const line3 of content.split("\n")) {
    if (!line3.trim()) continue;
    try {
      const row = JSON.parse(line3);
      if (row?.type !== "session_meta") continue;
      const payload = objectValue(row.payload);
      const id = stringValue(payload.id) || stringValue(payload.session_id);
      if (!id) continue;
      return {
        id,
        cwd: stringValue(payload.cwd),
        timestamp: validTimestamp(payload.timestamp) ?? validTimestamp(row.timestamp),
        originator: stringValue(payload.originator),
        source: payload.source,
        threadSource: payload.thread_source,
        parentThreadId: stringValue(payload.parent_thread_id) || void 0
      };
    } catch {
    }
  }
  return null;
}
function readHeader(records) {
  for (const record2 of records) {
    if (record2.type !== "session_meta") continue;
    const payload = record2.payload;
    const id = stringValue(payload.id) || stringValue(payload.session_id);
    if (!id) continue;
    return {
      id,
      cwd: stringValue(payload.cwd),
      timestamp: validTimestamp(payload.timestamp) ?? record2.timestamp,
      originator: stringValue(payload.originator),
      source: payload.source,
      threadSource: payload.thread_source,
      parentThreadId: stringValue(payload.parent_thread_id) || void 0
    };
  }
  return null;
}
function shouldExclude(header) {
  const originator = header.originator.toLowerCase();
  if (originator === "codex_exec") return true;
  if (typeof header.source === "string" && header.source.toLowerCase() === "exec") return true;
  if (header.parentThreadId) return true;
  if (containsChildMarker(header.source) || containsChildMarker(header.threadSource)) return true;
  return false;
}
function containsChildMarker(value) {
  if (typeof value === "string") return /subagent|guardian[_-]?review/i.test(value);
  if (Array.isArray(value)) return value.some(containsChildMarker);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(
    ([key, child]) => /subagent|guardian[_-]?review|thread_spawn/i.test(key) || containsChildMarker(child)
  );
}
function preferCandidate(next, current) {
  if (next.active !== current.active) return next.active;
  if (next.sourceMtimeMs !== current.sourceMtimeMs) return next.sourceMtimeMs > current.sourceMtimeMs;
  return next.sourcePath < current.sourcePath;
}
function parseCodexJsonl(sourcePath, content, titleMap = /* @__PURE__ */ new Map(), sourceMtimeMs = sourceMtime(sourcePath)) {
  const records = parseRecords(content);
  const header = readHeader(records);
  const fallbackId = rolloutIdFromPath(sourcePath);
  const sessionId = header?.id || fallbackId;
  const shortId = shortCodexId(sessionId);
  const cwd = header?.cwd ?? "";
  const fallbackTime = validMtime(sourceMtimeMs);
  const recordTimes = records.flatMap((record2) => record2.timestamp ? [record2.timestamp] : []);
  const startedAt = header?.timestamp ?? recordTimes[0] ?? fallbackTime;
  const endedAt = latestTimestamp(recordTimes) ?? header?.timestamp ?? fallbackTime;
  if (!header || shouldExclude(header)) {
    return emptySession(sourcePath, sessionId, shortId, cwd, startedAt, endedAt);
  }
  const displayMessages = [];
  const responseMessages = [];
  const responseReasoning = [];
  const displayReasoning = [];
  const responseTools = [];
  const responseToolKeys = /* @__PURE__ */ new Set();
  const responseOutputKeys = /* @__PURE__ */ new Set();
  const eventTools = [];
  const responseToolSpans = /* @__PURE__ */ new Map();
  for (const record2 of records) {
    const subtype = stringValue(record2.payload.type);
    if (record2.type === "response_item") {
      if (subtype === "message") {
        const role = stringValue(record2.payload.role);
        if (role !== "user" && role !== "assistant") continue;
        const rawText = role === "user" ? extractVisibleUserText(record2.payload) : extractText(record2.payload.content);
        const text2 = sanitizeCodexText(rawText);
        if (!text2) continue;
        responseMessages.push(textMessage(record2, role, text2));
      } else if (subtype === "agent_message") {
        continue;
      } else if (subtype === "reasoning") {
        const reasoning = reasoningText(record2.payload);
        if (reasoning) responseReasoning.push(reasoningMessage(record2, reasoning));
      } else if (subtype === "image_generation_call") {
        const projected = responseImageGeneration(record2);
        const callKey = projected[0].id ?? `${subtype}:${record2.index}`;
        if (!responseToolKeys.has(callKey)) {
          responseToolKeys.add(callKey);
          responseTools.push(projected[0]);
        }
        if (projected[1] && !responseOutputKeys.has(callKey)) {
          responseOutputKeys.add(callKey);
          responseTools.push(projected[1]);
        }
      } else if (RESPONSE_TOOL_CALLS.has(subtype)) {
        const projected = responseToolCall(record2, subtype);
        const key = projected.id ?? `${subtype}:${record2.index}`;
        if (!responseToolKeys.has(key)) {
          responseToolKeys.add(key);
          responseTools.push(projected);
        }
        extendToolSpan(responseToolSpans, key, record2.index, {
          signature: projected.toolSignature,
          toolUseId: projected.id
        });
      } else if (RESPONSE_TOOL_OUTPUTS.has(subtype)) {
        const projected = responseToolOutput(record2);
        const key = projected.id ?? `${subtype}:${record2.index}`;
        if (!responseOutputKeys.has(key)) {
          responseOutputKeys.add(key);
          responseTools.push(projected);
        }
        extendToolSpan(responseToolSpans, key, record2.index, {
          hasOutput: projected.contentBlocks.some(
            (block) => block.type === "tool_result" && block.content.length > 0
          )
        });
      }
      continue;
    }
    if (record2.type !== "event_msg") continue;
    if (subtype === "user_message" || subtype === "agent_message") {
      const role = subtype === "user_message" ? "user" : "assistant";
      const text2 = sanitizeCodexText(stringValue(record2.payload.message));
      if (text2) displayMessages.push(textMessage(record2, role, text2));
      continue;
    }
    if (subtype !== "item_completed") continue;
    const item = objectValue(record2.payload.item);
    const itemType = stringValue(item.type);
    if (itemType === "UserMessage" || itemType === "AgentMessage") {
      const role = itemType === "UserMessage" ? "user" : "assistant";
      const text2 = sanitizeCodexText(extractText(item.content));
      if (text2) {
        const projected = textMessage(record2, role, text2);
        projected.id = stringValue(item.id) || void 0;
        displayMessages.push(projected);
      }
    } else if (itemType === "Reasoning") {
      const reasoning = reasoningText(item);
      if (reasoning) {
        const projected = reasoningMessage(record2, reasoning);
        projected.id = stringValue(item.id) || void 0;
        displayReasoning.push(projected);
      }
    } else if (itemType === "CommandExecution" || itemType === "McpToolCall") {
      eventTools.push(...eventToolMessages(record2, item, itemType));
    }
  }
  const messages = [
    ...mergeTextLanes(displayMessages, responseMessages),
    ...mergeReasoningLanes(responseReasoning, displayReasoning),
    ...responseTools,
    ...eventToolsOutsideResponseSpans(eventTools, responseToolSpans)
  ].sort((a, b2) => a.index - b2.index || a.order - b2.order).map(toSessionMessage);
  const firstUser = messages.find((message) => message.role === "user")?.text ?? "";
  const indexedTitle = usableTitle(titleMap.get(sessionId) ?? "");
  const title = indexedTitle || firstUser || shortId;
  const { slug, display } = deriveSlug(title);
  return {
    tool: "codex",
    sessionId,
    shortId,
    project: cachedProjectSlug(cwd),
    projectRaw: cwd,
    startedAt,
    endedAt,
    nameSlug: slug,
    displayName: display,
    messages,
    sourcePath
  };
}
function mergeTextLanes(displayMessages, responseMessages) {
  const usedDisplay = /* @__PURE__ */ new Set();
  const unmatchedResponses = [];
  for (const response of responseMessages) {
    const match = displayMessages.findIndex(
      (display, index) => !usedDisplay.has(index) && sameVisibleMessage(response, display)
    );
    if (match >= 0) usedDisplay.add(match);
    else unmatchedResponses.push(response);
  }
  return [...displayMessages, ...unmatchedResponses];
}
function sameVisibleMessage(a, b2) {
  if (a.role !== b2.role) return false;
  if (a.id && b2.id && a.id === b2.id) return true;
  return Math.abs(a.index - b2.index) <= 3 && normalizeText(a.text) === normalizeText(b2.text);
}
function mergeReasoningLanes(response, display) {
  const usedDisplay = /* @__PURE__ */ new Set();
  const out = [...response];
  for (const item of response) {
    const match = display.findIndex(
      (candidate, index) => !usedDisplay.has(index) && (item.id && candidate.id && item.id === candidate.id || Math.abs(item.index - candidate.index) <= 3 && item.reasoning === candidate.reasoning)
    );
    if (match >= 0) usedDisplay.add(match);
  }
  for (let i2 = 0; i2 < display.length; i2++) {
    if (!usedDisplay.has(i2)) out.push(display[i2]);
  }
  return out;
}
function extendToolSpan(spans, key, index, update) {
  const span = spans.get(key);
  if (span) {
    span.start = Math.min(span.start, index);
    span.end = Math.max(span.end, index);
    if (update.signature) span.signature = update.signature;
    if (update.toolUseId) span.toolUseId = update.toolUseId;
    if (update.hasOutput) span.hasOutput = true;
  } else {
    spans.set(key, {
      start: index,
      end: index,
      hasOutput: update.hasOutput ?? false,
      ...update.signature ? { signature: update.signature } : {},
      ...update.toolUseId ? { toolUseId: update.toolUseId } : {}
    });
  }
}
function eventToolsOutsideResponseSpans(eventTools, spans) {
  const unmatchedSpans = [...spans.values()];
  const matchedEvents = /* @__PURE__ */ new Map();
  for (const event of eventTools) {
    if (!event.id || !event.toolSignature) continue;
    const match = unmatchedSpans.findIndex(
      (span) => span.signature === event.toolSignature && event.index >= span.start - 1 && event.index <= span.end + 1
    );
    if (match >= 0) {
      matchedEvents.set(event.id, unmatchedSpans[match]);
      unmatchedSpans.splice(match, 1);
    }
  }
  const out = [];
  for (const event of eventTools) {
    const span = event.id ? matchedEvents.get(event.id) : void 0;
    if (!span) {
      out.push(event);
      continue;
    }
    const result = event.contentBlocks.find((block) => block.type === "tool_result");
    if (!result || span.hasOutput) continue;
    out.push({
      ...event,
      id: span.toolUseId ?? event.id,
      contentBlocks: [{
        ...result,
        ...span.toolUseId ? { toolUseId: span.toolUseId } : {}
      }]
    });
  }
  return out;
}
function textMessage(record2, role, text2) {
  const id = stringValue(record2.payload.id) || void 0;
  return {
    index: record2.index,
    order: 0,
    id,
    role,
    text: text2,
    timestamp: record2.timestamp,
    contentBlocks: [{ type: "text", text: text2 }]
  };
}
function reasoningMessage(record2, reasoning) {
  return {
    index: record2.index,
    order: 0,
    id: stringValue(record2.payload.id) || void 0,
    role: "assistant",
    text: "",
    reasoning,
    timestamp: record2.timestamp,
    contentBlocks: [{ type: "thinking", thinking: reasoning }]
  };
}
function responseImageGeneration(record2) {
  const payload = record2.payload;
  const id = stringValue(payload.call_id) || stringValue(payload.id) || `codex-image-${record2.index}`;
  const prompt = stringValue(payload.revised_prompt);
  const messages = [{
    index: record2.index,
    order: 0,
    id,
    role: "assistant",
    text: "",
    timestamp: record2.timestamp,
    contentBlocks: [{
      type: "tool_use",
      name: "image_generation",
      input: prompt ? { prompt } : {},
      id
    }]
  }];
  if (payload.result !== void 0 && payload.result !== null) {
    messages.push({
      index: record2.index,
      order: 1,
      id,
      role: "tool",
      text: "",
      timestamp: record2.timestamp,
      contentBlocks: [{
        type: "tool_result",
        content: flattenToolOutput(payload.result),
        toolUseId: id
      }]
    });
  }
  return messages;
}
function responseToolCall(record2, subtype) {
  const payload = record2.payload;
  const id = stringValue(payload.call_id) || stringValue(payload.id) || void 0;
  let name = responseToolName(payload);
  let input;
  if (subtype === "function_call") input = parseMaybeJson(payload.arguments);
  else if (subtype === "custom_tool_call") {
    const parsed = parseMaybeJson(payload.input);
    input = name === "apply_patch" && typeof parsed === "string" ? { patch: parsed } : parsed;
  } else if (subtype === "local_shell_call") {
    name ||= "local_shell";
    input = payload.action ?? payload.command ?? {};
  } else if (subtype === "tool_search_call") {
    name ||= "tool_search";
    input = payload.arguments ?? { execution: payload.execution };
  } else {
    name ||= "web_search";
    input = payload.action ?? {};
  }
  return {
    index: record2.index,
    order: 0,
    id,
    role: "assistant",
    text: "",
    timestamp: record2.timestamp,
    contentBlocks: [{ type: "tool_use", name: name || subtype, input: input ?? {}, ...id ? { id } : {} }],
    toolSignature: toolSignature(name || subtype, input ?? {})
  };
}
function responseToolOutput(record2) {
  const payload = record2.payload;
  const id = stringValue(payload.call_id) || stringValue(payload.id) || void 0;
  const content = flattenToolOutput(payload.output ?? payload.tools ?? payload.result);
  return {
    index: record2.index,
    order: 1,
    id,
    role: "tool",
    text: "",
    timestamp: record2.timestamp,
    contentBlocks: [{ type: "tool_result", content, ...id ? { toolUseId: id } : {} }]
  };
}
function eventToolMessages(record2, item, itemType) {
  const id = stringValue(item.id) || `codex-event-${record2.index}`;
  let name;
  let input;
  let output;
  if (itemType === "CommandExecution") {
    name = "exec";
    const command = Array.isArray(item.command) ? item.command.filter((part) => typeof part === "string") : stringValue(item.command);
    input = { cmd: command, cwd: stringValue(item.cwd) };
    output = item.aggregated_output ?? item.formatted_output ?? item.stdout ?? item.stderr;
  } else {
    const server = stringValue(item.server);
    const tool = stringValue(item.tool) || "tool";
    name = server ? `${server}.${tool}` : tool;
    input = item.arguments ?? {};
    output = item.result ?? item.error;
  }
  const messages = [{
    index: record2.index,
    order: 0,
    id,
    role: "assistant",
    text: "",
    timestamp: record2.timestamp,
    contentBlocks: [{ type: "tool_use", name, input, id }],
    toolSignature: toolSignature(name, input)
  }];
  if (output !== void 0) {
    messages.push({
      index: record2.index,
      order: 1,
      id,
      role: "tool",
      text: "",
      timestamp: record2.timestamp,
      contentBlocks: [{ type: "tool_result", content: flattenToolOutput(output), toolUseId: id }]
    });
  }
  return messages;
}
function toSessionMessage(message) {
  const out = {
    role: message.role,
    text: message.text,
    timestamp: message.timestamp,
    contentBlocks: message.contentBlocks
  };
  if (message.reasoning) out.reasoning = message.reasoning;
  return out;
}
function extractVisibleUserText(payload) {
  const content = Array.isArray(payload.content) ? payload.content : [];
  const passthrough = objectValue(
    payload.internal_chat_message_metadata_passthrough ?? payload.metadata
  );
  const kinds = Array.isArray(passthrough.content_item_kinds) ? passthrough.content_item_kinds : [];
  if (kinds.length === 0) return extractText(content);
  return content.map((item, index) => kinds[index] === "user.text" ? extractText([item]) : "").filter(Boolean).join("\n");
}
function reasoningText(payload) {
  const summary = extractText(payload.summary ?? payload.summary_text);
  const content = extractText(payload.content ?? payload.raw_content);
  return sanitizeCodexText([summary, content].filter(Boolean).join("\n"));
}
function extractText(value) {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";
  const texts = [];
  for (const part of value) {
    if (typeof part === "string") texts.push(part);
    else if (part && typeof part === "object") {
      const row = part;
      if (typeof row.text === "string") texts.push(row.text);
      else if (typeof row.content === "string" || Array.isArray(row.content)) {
        const nested = extractText(row.content);
        if (nested) texts.push(nested);
      }
    }
  }
  return texts.join("\n");
}
function toolSignature(name, input) {
  const canonicalName = canonicalToolName(name);
  const family = ["exec", "exec_command", "local_shell"].includes(canonicalName) ? "shell" : canonicalName;
  if (family === "shell") {
    const command = toolCommandText(input);
    if (command) return `shell:${command.trim()}`;
  }
  if (family === "apply_patch") {
    const patch = objectValue(input).patch;
    if (typeof patch === "string") return `apply_patch:${normalizeText(patch)}`;
  }
  return `${family}:${stableJson(input)}`;
}
function toolCommandText(input) {
  if (typeof input === "string") return input;
  const row = objectValue(input);
  return commandTextForSignature(row.command) ?? commandTextForSignature(row.cmd);
}
function commandTextForSignature(value) {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return null;
  const parts = value.filter((part) => typeof part === "string");
  if (parts.length === 0) return null;
  const executable2 = parts[0].split(/[/\\]/).pop().toLowerCase();
  if (["sh", "bash", "zsh", "fish", "pwsh", "powershell", "powershell.exe", "cmd", "cmd.exe"].includes(executable2)) {
    const commandFlag = parts.findIndex(
      (part, index) => index > 0 && (/^-[a-z]*c[a-z]*$/i.test(part) || /^--?command$/i.test(part) || /^\/c$/i.test(part))
    );
    if (commandFlag >= 0 && parts[commandFlag + 1]) return parts[commandFlag + 1];
  }
  return parts.map(formatSignatureArg).join(" ");
}
function formatSignatureArg(value) {
  if (/^[A-Za-z0-9_./:@%+=,-]+$/.test(value)) return value;
  return JSON.stringify(value);
}
function responseToolName(payload) {
  const name = stringValue(payload.name);
  const embedded = canonicalToolName(name);
  if (embedded !== name) return embedded;
  const namespace = canonicalToolName(stringValue(payload.namespace));
  if (!namespace || name.startsWith(namespace + ".")) return name;
  return name ? `${namespace}.${name}` : namespace;
}
function canonicalToolName(name) {
  const parts = name.split("__");
  if (parts[0] === "mcp" && parts.length >= 3) {
    return `${parts[1]}.${parts.slice(2).join("__")}`;
  }
  if (parts[0] === "mcp" && parts.length === 2) return parts[1];
  return name;
}
function stableJson(value) {
  try {
    return JSON.stringify(sortJsonValue(value)) ?? String(value);
  } catch {
    return String(value);
  }
}
function sortJsonValue(value) {
  if (Array.isArray(value)) return value.map(sortJsonValue);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).sort(([a], [b2]) => a.localeCompare(b2)).map(([key, child]) => [key, sortJsonValue(child)])
  );
}
function flattenToolOutput(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const typedText = value.map((part) => {
      if (!part || typeof part !== "object") return null;
      const text2 = part.text;
      return typeof text2 === "string" ? text2 : null;
    });
    if (typedText.every((part) => part !== null)) return typedText.join("");
  }
  if (value === void 0) return "";
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
function parseMaybeJson(value) {
  if (typeof value !== "string") return value ?? {};
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
function sanitizeCodexText(text2) {
  let value = text2;
  for (const tag of SYNTHETIC_TAGS) {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    value = value.replace(new RegExp(`<${escaped}\\b[^>]*>[\\s\\S]*?<\\/${escaped}>`, "gi"), "");
  }
  value = value.replace(
    /<(external_[A-Za-z0-9_:-]+)\b[^>]*>[\s\S]*?<\/\1>/gi,
    ""
  );
  value = value.replace(/<external_[A-Za-z0-9_:-]+\b[^>]*\/>/gi, "");
  value = value.replace(
    /^# AGENTS\.md instructions[^\n]*\r?\n\s*\r?\n<INSTRUCTIONS>[\s\S]*?<\/INSTRUCTIONS>\s*/i,
    ""
  );
  value = value.replace(/^# AGENTS\.md instructions[^\n]*\r?\n[\s\S]*?(?:\r?\n){2}/, "");
  if (/^# AGENTS\.md instructions/i.test(value.trimStart())) return "";
  if (/^<(?:environment_context|permissions|turn_aborted|subagent_notification|codex_internal_context|goal_context|user_shell_command|external_[A-Za-z0-9_:-]+)\b/i.test(value.trimStart())) return "";
  return value.trim();
}
function usableTitle(title) {
  const value = sanitizeCodexText(title);
  if (!value || /^</.test(value) || /^Base directory for this skill:/i.test(value)) return "";
  return value;
}
function shortCodexId(id) {
  const compact = id.replace(/-/g, "");
  return compact.slice(-8) || "untitled";
}
function rolloutIdFromPath(path) {
  const file = basename5(path, ".jsonl");
  const uuid = file.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i)?.[1];
  return uuid ?? file.replace(/^rollout-/, "");
}
function sourceMtime(path) {
  try {
    return statSync7(path).mtimeMs;
  } catch {
    return Date.now();
  }
}
function validMtime(mtimeMs) {
  return Number.isFinite(mtimeMs) && mtimeMs > 0 ? new Date(mtimeMs).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
}
function validTimestamp(value) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) return void 0;
  return new Date(value).toISOString();
}
function latestTimestamp(values) {
  let latest;
  let latestMs = -Infinity;
  for (const value of values) {
    const ms = Date.parse(value);
    if (ms > latestMs) {
      latestMs = ms;
      latest = value;
    }
  }
  return latest;
}
function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}
function stringValue(value) {
  return typeof value === "string" ? value : "";
}
function objectValue(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function emptySession(sourcePath, sessionId, shortId, cwd, startedAt, endedAt) {
  return {
    tool: "codex",
    sessionId,
    shortId,
    project: cachedProjectSlug(cwd),
    projectRaw: cwd,
    startedAt,
    endedAt,
    nameSlug: "untitled",
    displayName: "untitled",
    messages: [],
    sourcePath
  };
}
var SYNTHETIC_TAGS, RESPONSE_TOOL_CALLS, RESPONSE_TOOL_OUTPUTS, CodexAdapter;
var init_codex = __esm({
  "src/_shared/sources/codex.ts"() {
    "use strict";
    init_project_identity();
    init_slug();
    SYNTHETIC_TAGS = [
      "system-reminder",
      "local-command-caveat",
      "local-command-stdout",
      "command-message",
      "command-name",
      "command-args",
      "task-notification",
      "environment_context",
      "permissions",
      "turn_aborted",
      "subagent_notification",
      "recommended-plugin",
      "in-app-browser-context",
      "codex_internal_context",
      "goal_context",
      "user_shell_command",
      "recommended_plugins",
      "skill",
      "bash-input",
      "bash-stdout",
      "bash-stderr",
      "model_switch",
      "personality_spec",
      "token_budget"
    ];
    RESPONSE_TOOL_CALLS = /* @__PURE__ */ new Set([
      "function_call",
      "custom_tool_call",
      "local_shell_call",
      "tool_search_call",
      "web_search_call"
    ]);
    RESPONSE_TOOL_OUTPUTS = /* @__PURE__ */ new Set([
      "function_call_output",
      "custom_tool_call_output",
      "tool_search_output"
    ]);
    CodexAdapter = class {
      constructor(root = join36(homedir7(), ".codex")) {
        this.root = root;
      }
      name = "codex";
      async *discover() {
        if (!existsSync31(this.root)) return;
        const titleMap = readTitleMap(join36(this.root, "session_index.jsonl"));
        const candidates = [];
        for (const [dir, active] of [
          [join36(this.root, "sessions"), true],
          [join36(this.root, "archived_sessions"), false]
        ]) {
          for (const sourcePath of collectRolloutPaths(dir)) {
            try {
              const st = statSync7(sourcePath);
              if (st.size === 0) continue;
              const content = readFileSync30(sourcePath, "utf8");
              const header = readHeaderFromContent(content);
              if (!header || shouldExclude(header)) continue;
              candidates.push({ sourcePath, sourceMtimeMs: st.mtimeMs, header, active });
            } catch {
            }
          }
        }
        const selected = /* @__PURE__ */ new Map();
        for (const candidate of candidates) {
          const current = selected.get(candidate.header.id);
          if (!current || preferCandidate(candidate, current)) {
            selected.set(candidate.header.id, candidate);
          }
        }
        for (const candidate of [...selected.values()].sort((a, b2) => a.sourcePath.localeCompare(b2.sourcePath))) {
          let content;
          let sourceMtimeMs;
          try {
            content = readFileSync30(candidate.sourcePath, "utf8");
            sourceMtimeMs = statSync7(candidate.sourcePath).mtimeMs;
          } catch {
            continue;
          }
          const indexedTitle = usableTitle(titleMap.get(candidate.header.id) ?? "");
          const location = relative5(this.root, candidate.sourcePath);
          const sha = createHash7("sha256").update(content).update("\0").update(indexedTitle).update("\0").update(location).update("\0full-session-id-path-v1").digest("hex");
          yield {
            sourcePath: candidate.sourcePath,
            sourceMtimeMs,
            sourceSha256: sha,
            load: async () => parseCodexJsonl(
              candidate.sourcePath,
              content,
              titleMap,
              sourceMtimeMs
            )
          };
        }
      }
    };
  }
});

// src/spool/scan-and-import.ts
import { realpathSync as realpathSync6, rmSync as rmSync6 } from "node:fs";
import { resolve as resolve12, sep as sep9 } from "node:path";
async function scanAndImport(opts) {
  const { spoolRoot } = ensureSpoolDir();
  const adapters = [
    new ClaudeCodeAdapter(),
    new VSCodeCopilotAdapter(),
    new CodexAdapter()
  ];
  const idx = loadIndex(spoolRoot);
  const pendingRemovals = /* @__PURE__ */ new Set();
  const result = {
    imported: 0,
    skipped: 0,
    filteredAsPseudoProject: 0,
    filteredByProject: 0
  };
  for (const adapter of adapters) {
    for await (const discovered of adapter.discover()) {
      let session;
      try {
        session = await discovered.load();
      } catch {
        continue;
      }
      if (!isRealProjectPath(session.project)) {
        result.filteredAsPseudoProject++;
        continue;
      }
      if (opts.projectFilter && session.project !== opts.projectFilter) {
        result.filteredByProject++;
        continue;
      }
      if (hasUnchanged(idx, session.tool, session.sessionId, discovered.sourceMtimeMs, discovered.sourceSha256)) {
        result.skipped++;
        continue;
      }
      if (session.messages.length === 0) {
        result.skipped++;
        continue;
      }
      const indexKey = keyFor(session.tool, session.sessionId);
      const previousPath = idx.entries[indexKey]?.relativePath;
      const written = writeSession(spoolRoot, session, { includeReasoning: true });
      if (previousPath && previousPath !== written.md) {
        pendingRemovals.add(previousPath);
      }
      const entry = {
        sessionId: session.sessionId,
        shortId: session.shortId,
        tool: session.tool,
        project: session.project,
        projectRaw: session.projectRaw,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        nameSlug: session.nameSlug,
        displayName: session.displayName,
        relativePath: written.md,
        sourcePath: session.sourcePath,
        sourceMtimeMs: discovered.sourceMtimeMs,
        sourceSha256: discovered.sourceSha256
      };
      upsertEntry(idx, entry);
      result.imported++;
    }
  }
  saveIndex(spoolRoot, idx);
  removeSupersededRenderedSessions(spoolRoot, idx, pendingRemovals);
  return result;
}
function removeSupersededRenderedSessions(spoolRoot, idx, previousPaths) {
  if (previousPaths.size === 0) return;
  const rawRoot = resolve12(spoolRoot, "raw_sessions");
  const referenced = /* @__PURE__ */ new Set();
  for (const entry of Object.values(idx.entries)) {
    const abs = resolve12(spoolRoot, entry.relativePath);
    referenced.add(abs);
    try {
      referenced.add(realpathSync6.native(abs));
    } catch {
    }
  }
  for (const previousPath of previousPaths) {
    const previousAbs = resolve12(spoolRoot, previousPath);
    if (!previousAbs.startsWith(rawRoot + sep9) || referenced.has(previousAbs)) continue;
    try {
      if (!referenced.has(realpathSync6.native(previousAbs))) rmSync6(previousAbs);
    } catch {
    }
  }
}
var init_scan_and_import = __esm({
  "src/spool/scan-and-import.ts"() {
    "use strict";
    init_claude_code();
    init_vscode_copilot();
    init_codex();
    init_project_filter();
    init_index_store();
    init_ensure_dir();
    init_writer();
  }
});

// src/digest/orchestrator.ts
var orchestrator_exports = {};
__export(orchestrator_exports, {
  orchestrateCmd: () => orchestrateCmd
});
async function orchestrateCmd(opts) {
  if (opts.mode !== "project" && opts.mode !== "global") {
    throw new Error(`Invalid mode '${opts.mode}'. Expected 'project' or 'global'.`);
  }
  ensureSpoolDir();
  let result;
  if (opts.mode === "project") {
    const cwd = opts.cwd ?? process.cwd();
    const project = cachedProjectSlug(cwd);
    const scan = await scanAndImport({ projectFilter: project });
    result = {
      mode: "project",
      project,
      cwd,
      scan,
      nextStep: "run-prepare-then-digest"
    };
  } else {
    const scan = await scanAndImport({ projectFilter: null });
    result = {
      mode: "global",
      project: null,
      cwd: null,
      scan,
      nextStep: "run-fanout-then-finalize"
    };
  }
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}
var init_orchestrator = __esm({
  "src/digest/orchestrator.ts"() {
    "use strict";
    init_ensure_dir();
    init_scan_and_import();
    init_project_identity();
  }
});

// node_modules/commander/esm.mjs
var import_index = __toESM(require_commander(), 1);
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError,
  InvalidArgumentError,
  InvalidOptionArgumentError,
  // deprecated old name
  Command,
  Argument,
  Option,
  Help
} = import_index.default;

// src/plugin-cli.ts
import { readFileSync as readFileSync31 } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname as dirname9, resolve as resolve13 } from "node:path";
function readPackageVersion() {
  const here = dirname9(fileURLToPath(import.meta.url));
  for (const rel of ["../package.json", "../../package.json", "../../../package.json"]) {
    try {
      return JSON.parse(readFileSync31(resolve13(here, rel), "utf8")).version;
    } catch {
    }
  }
  return "0.0.0-unknown";
}
var collect = (value, previous) => [...previous ?? [], value];
async function eachProposal(ids, one) {
  const unique = [...new Set(ids)];
  if (unique.length === 1) {
    console.log(JSON.stringify(await one(unique[0])));
    return;
  }
  const results = [];
  for (const id of unique) {
    try {
      results.push({ id, ok: true, ...await one(id) });
    } catch (e) {
      results.push({ id, ok: false, error: e instanceof Error ? e.message : String(e) });
    }
  }
  const failed = results.filter((r2) => !r2.ok).length;
  console.log(JSON.stringify({ done: results.length - failed, failed, results }, null, 2));
  if (failed > 0) process.exitCode = 1;
}
async function run(argv) {
  const program2 = new Command();
  program2.name("memarium-plugin").description("Memarium Claude Code plugin internal CLI (invoked by skills, not by users)").version(readPackageVersion(), "-v, --version", "print the installed plugin version");
  program2.command("list-projects").description("List projects with pending sessions in the spool. Used by /memarium to detect mode.").action(async () => {
    const { listProjectsCmd: listProjectsCmd2 } = await Promise.resolve().then(() => (init_list_projects(), list_projects_exports));
    await listProjectsCmd2();
  });
  program2.command("status").description("Digest coverage: synced sessions vs digested vs pending, plus episode + memory (typed / entities / Q&A) layer counts.").action(async () => {
    const { statusCmd: statusCmd2 } = await Promise.resolve().then(() => (init_status(), status_exports));
    await statusCmd2();
  });
  program2.command("prepare").description("Emit the JSON payload of new sessions for the /memarium skill to digest.").option("--cwd <path>", "treat this dir as the user's cwd (default: process.cwd())").option("--project <slug>", "force a specific project slug").action(async (opts) => {
    const { prepareCmd: prepareCmd2 } = await Promise.resolve().then(() => (init_prepare(), prepare_exports));
    await prepareCmd2({ cwd: opts.cwd, project: opts.project });
  });
  program2.command("finalize").description("Ensure the session-repo is a git repo, commit all plugin-written paths (raw_sessions/memory/index), and push if a remote is configured. Never stages foreign files.").option("--no-push", "commit locally only; never push even if a remote is configured").action(async (o2) => {
    const { finalizeCmd: finalizeCmd2 } = await Promise.resolve().then(() => (init_finalize(), finalize_exports));
    const r2 = await finalizeCmd2({ noPush: o2.push === false });
    process.stdout.write(JSON.stringify(r2, null, 2) + "\n");
  });
  program2.command("memory-write").description("Write typed-memory .md files + update the memory index from an agent JSON payload.").option("--input <path>", "path to memory entries JSON").action(async (opts) => {
    const { memoryWriteCmd: memoryWriteCmd2 } = await Promise.resolve().then(() => (init_memory_write(), memory_write_exports));
    const report = await memoryWriteCmd2({ inputPath: opts.input });
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  });
  program2.command("memory-index").description("Rebuild .memarium/index.memory.json from the memory/ markdown files.").action(async () => {
    const { memoryIndexCmd: memoryIndexCmd2 } = await Promise.resolve().then(() => (init_memory_index(), memory_index_exports));
    const report = await memoryIndexCmd2();
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  });
  program2.command("skip-write").description("Record intentionally-not-digested sessions in the local skip ledger (.memarium/index.skips.json) so the digest doesn't re-propose them. --input JSON: [{sessionId,reason?}] or {sessions:[...]}.").requiredOption("--input <path>", "path to skip entries JSON (required)").action(async (opts) => {
    const { skipWriteCmd: skipWriteCmd2 } = await Promise.resolve().then(() => (init_skip_write(), skip_write_exports));
    const report = await skipWriteCmd2({ inputPath: opts.input });
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  });
  program2.command("memory-query").description("Load typed memory for the cwd's project and emit layered context (Core/Procedures/Semantic/Episodes/Conflicts) + primer.").option("--cwd <path>", "treat this dir as the user's cwd (default: process.cwd())").option("--project <slug>", "use this project instead of resolving one from --cwd").option("--type <type>", "filter by memory type").option("--q <text>", "free-text query").option("--dedup-check", "before a write: the 5 current entries most like --q (episodic only with --type episodic) and the store/update/merge/skip choice; records no usage").action(async (opts) => {
    const { memoryQueryCmd: memoryQueryCmd2, memoryDedupCheckCmd: memoryDedupCheckCmd2 } = await Promise.resolve().then(() => (init_memory_query(), memory_query_exports));
    await (opts.dedupCheck ? memoryDedupCheckCmd2(opts) : memoryQueryCmd2(opts));
  });
  program2.command("memory-primer").description("Read-only: print the cwd project's primer markdown (used by the SessionStart hook). Never writes, always exits 0.").option("--cwd <path>", "treat this dir as the user's cwd (default: process.cwd())").action(async (opts) => {
    const { memoryPrimerCmd: memoryPrimerCmd2 } = await Promise.resolve().then(() => (init_memory_primer(), memory_primer_exports));
    await memoryPrimerCmd2({ cwd: opts.cwd });
  });
  program2.command("retro-gate").description("Read-only advisory Stop gate: inspect current-turn tool results and bounded Bash mutation evidence; request one retro assessment unless already prompted, captured or declined. Never forces a memory write or calls an LLM; malformed input is nonblocking.").action(async () => {
    const { retroGateCmd: retroGateCmd2 } = await Promise.resolve().then(() => (init_retro_gate(), retro_gate_exports));
    await retroGateCmd2();
  });
  program2.command("entity-write").description("Write entity-wiki .md pages + update .memarium/index.entity.json from an agent JSON payload.").option("--input <path>", "path to entity pages JSON").action(async (o2) => {
    const { entityWriteCmd: entityWriteCmd2 } = await Promise.resolve().then(() => (init_entity_write(), entity_write_exports));
    const r2 = await entityWriteCmd2({ inputPath: o2.input });
    process.stdout.write(JSON.stringify(r2, null, 2) + "\n");
  });
  program2.command("entity-index").description("Rebuild .memarium/index.entity.json from memory/entities/ markdown.").action(async () => {
    const { entityIndexCmd: entityIndexCmd2 } = await Promise.resolve().then(() => (init_entity_index(), entity_index_exports));
    const r2 = await entityIndexCmd2();
    process.stdout.write(JSON.stringify(r2, null, 2) + "\n");
  });
  program2.command("entity-query").description("Load entity wiki for the cwd's project, score, and emit ranked entities. --entity <name> adds a reverse lookup of memories referencing it (for digest authoring).").option("--cwd <path>", "treat this dir as cwd (default process.cwd())").option("--q <text>", "free-text query").option("--kind <kind>", "filter by entity kind (file|symbol|api|concept|person)").option("--entity <name>", "reverse-lookup: entities + memories referencing this name").action(async (o2) => {
    const { entityQueryCmd: entityQueryCmd2 } = await Promise.resolve().then(() => (init_entity_query(), entity_query_exports));
    await entityQueryCmd2(o2);
  });
  program2.command("qa-write").description("Write distilled Q&A .md pages + update .memarium/index.qa.json from an agent JSON payload.").option("--input <path>", "path to qa pages JSON").action(async (o2) => {
    const { qaWriteCmd: qaWriteCmd2 } = await Promise.resolve().then(() => (init_qa_write(), qa_write_exports));
    const r2 = await qaWriteCmd2({ inputPath: o2.input });
    process.stdout.write(JSON.stringify(r2, null, 2) + "\n");
  });
  program2.command("qa-index").description("Rebuild .memarium/index.qa.json from memory/qa/ markdown.").action(async () => {
    const { qaIndexCmd: qaIndexCmd2 } = await Promise.resolve().then(() => (init_qa_index(), qa_index_exports));
    const r2 = await qaIndexCmd2();
    process.stdout.write(JSON.stringify(r2, null, 2) + "\n");
  });
  program2.command("qa-query").description("Load distilled Q&A for the cwd's project, score, and emit ranked Q&A (index-only, read-only).").option("--cwd <path>", "working directory to resolve the project from").option("--q <text>", "free-text query").option("--kind <kind>", "filter by qa kind (compound|troubleshooting|decision|operational)").action(async (o2) => {
    const { qaQueryCmd: qaQueryCmd2 } = await Promise.resolve().then(() => (init_qa_query(), qa_query_exports));
    await qaQueryCmd2(o2);
  });
  program2.command("memory-lint").description("Read-only integrity diagnostic across memory/entity/qa indexes (never writes the repo). --json for structured output; --fix queues review proposals for expired entries.").option("--cwd <path>", "scope findings to the project at this path (+ global/user); default: lint the whole store").option("--json", "emit the structured LintReport JSON instead of a human report").option("--fix", "queue a review proposal (status\u2192superseded) for each expired entry \u2014 goes through memory-diff/approve, never a direct write").action(async (o2) => {
    const { memoryLintCmd: memoryLintCmd2 } = await Promise.resolve().then(() => (init_memory_lint(), memory_lint_exports));
    await memoryLintCmd2({ cwd: o2.cwd, json: o2.json, fix: o2.fix });
  });
  program2.command("memory-archive").description("Archive stale/unused memories out of recall (reversible \u2014 keeps the .md + index row). Dry-run unless --apply.").option("--cwd <path>", "project dir (default: current dir); scopes the kept list shown \u2014 archive still plans store-wide").option("--json", "emit the structured plan / result JSON instead of a human report").option("--apply", "apply the plan (default: dry-run \u2014 prints the plan, writes nothing)").action(async (o2) => {
    const { memoryArchiveCmd: memoryArchiveCmd2 } = await Promise.resolve().then(() => (init_memory_archive(), memory_archive_exports));
    await memoryArchiveCmd2({ cwd: o2.cwd ?? process.cwd(), json: o2.json, apply: o2.apply });
  });
  program2.command("memory-unarchive").description("Restore an archived memory to its pre-archive status (active, or superseded for a superseded-cleanup archive; clears archivedAt/archivedReason). No-op if the id is unknown or not archived.").argument("<id>", "memory id to restore (e.g. semantic/<project>/<slug>)").option("--cwd <path>", "project dir (accepted for symmetry; the store is resolved from memariumHome())").action(async (id, o2) => {
    const { memoryUnarchiveCmd: memoryUnarchiveCmd2 } = await Promise.resolve().then(() => (init_memory_unarchive(), memory_unarchive_exports));
    await memoryUnarchiveCmd2({ id, cwd: o2.cwd });
  });
  program2.command("memory-propose").description("Queue a gated (core/procedural/pinned) memory change as a local proposal instead of writing it. Reads an --input JSON array of {entry, body, rationale?, sourceSession?}.").requiredOption("--input <path>", "JSON file: array of { entry, body, rationale?, sourceSession? }").action(async (o2) => {
    const { memoryProposeCmd: memoryProposeCmd2 } = await Promise.resolve().then(() => (init_memory_propose(), memory_propose_exports));
    const r2 = await memoryProposeCmd2({ inputPath: o2.input });
    console.log(JSON.stringify(r2));
  });
  program2.command("memory-diff").description("Read-only: show pending local memory proposals as a diff vs current live memory. Never writes.").option("--id <targetKey>", "show only the proposal for this target (e.g. core/user-workflow)").option("--json", "emit a structured JSON array instead of a human report").option("--summary", "only the queue's shape: counts by action/type/scope and the proposals needing a closer look").action(async (o2) => {
    const { memoryDiffCmd: memoryDiffCmd2 } = await Promise.resolve().then(() => (init_memory_diff(), memory_diff_exports));
    await memoryDiffCmd2(o2);
  });
  program2.command("memory-approve").description("Apply pending local memory proposals the reviewer names to live memory, delete them, and refresh affected primers. Each is checked on its own.").requiredOption("--id <targetKey>", "a proposal's target key (e.g. core/user-workflow); repeat for each reviewed proposal", collect).option("--confirm-target <version>", "apply although a target changed after queuing; the current version memory-diff shows. With several --id, bind each: <targetKey>=<version>", collect).action(async (o2) => {
    const { memoryApproveCmd: memoryApproveCmd2, confirmedFor: confirmedFor2 } = await Promise.resolve().then(() => (init_memory_approve(), memory_approve_exports));
    if (new Set(o2.id).size > 1 && o2.confirmTarget?.some((v) => !v.includes("="))) throw new Error("memory-approve: nothing was applied \u2014 with several --id, bind each confirmed version to its proposal: --confirm-target <targetKey>=<version>");
    await eachProposal(o2.id, (id) => memoryApproveCmd2({ id, confirmTarget: confirmedFor2(id, o2.confirmTarget) }));
  });
  program2.command("memory-reject").description("Discard pending local memory proposals the reviewer names without applying them.").requiredOption("--id <targetKey>", "a proposal's target key (e.g. core/user-workflow); repeat for each", collect).action(async (o2) => {
    const { memoryRejectCmd: memoryRejectCmd2 } = await Promise.resolve().then(() => (init_memory_reject(), memory_reject_exports));
    await eachProposal(o2.id, (id) => memoryRejectCmd2({ id }));
  });
  program2.command("recall").description("Ranked recall over typed memory. Stage 1 = this command (scored episodes + facts + procedures for --q); stage 2 = Read the top entry paths.").option("--cwd <path>", "infer project from this cwd").option("--project <slug>", "force a specific project slug").option("--q <text>", "task keywords to score against (title/summary/entities + file/commit overlap)").option("--all", "recall across every project (no cwd/project filter)").option("--limit <n>", "max hits to return (default 25)", (v) => parseInt(v, 10)).action(async (opts) => {
    const { recallCmd: recallCmd2 } = await Promise.resolve().then(() => (init_recall(), recall_exports));
    await recallCmd2({ cwd: opts.cwd, project: opts.project, q: opts.q, all: opts.all, limit: opts.limit });
  });
  program2.command("memory-evidence").description("Read-only: print the raw_sessions/*.md lines a memory's evidence anchors (<tool>:<sessionId>#L<start>[-L<end>]) point at. Never writes.").requiredOption("--id <memoryId>", "memory id (e.g. semantic/<project>/<slug>)").option("--json", "emit structured JSON instead of a human report").action(async (o2) => {
    const { memoryEvidenceCmd: memoryEvidenceCmd2 } = await Promise.resolve().then(() => (init_memory_evidence(), memory_evidence_exports));
    memoryEvidenceCmd2(o2);
  });
  program2.command("first-run").description("Show one-time onboarding tip if not shown before. Used by skill at start.").action(async () => {
    const { firstRunCmd: firstRunCmd2 } = await Promise.resolve().then(() => (init_first_run(), first_run_exports));
    await firstRunCmd2();
  });
  program2.command("orchestrate <mode>").description("Plugin's autonomy entry: scan local jsonl into spool, then yield to caller. Modes: project | global").option("--cwd <path>", "user cwd (project mode)").action(async (mode, opts) => {
    const { orchestrateCmd: orchestrateCmd2 } = await Promise.resolve().then(() => (init_orchestrator(), orchestrator_exports));
    await orchestrateCmd2({ mode, cwd: opts.cwd });
  });
  await program2.parseAsync(argv);
}
var _thisFile = fileURLToPath(import.meta.url);
var _mainFile = process.argv[1] ? resolve13(process.argv[1]) : "";
if (_thisFile === _mainFile || _mainFile.endsWith("memarium-plugin.js")) {
  run(process.argv).catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
export {
  run
};
