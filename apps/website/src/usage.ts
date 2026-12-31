export interface Usage {
  readonly use: readonly string[];
  readonly avoid: readonly string[];
}

export const USAGE: Readonly<Partial<Record<string, Usage>>> = {
  'button': {
    use: [
      'Something happens on this page: save, send, delete.',
      'One button is the main step of a view, and gets the primary variant.',
    ],
    avoid: [
      'Use a plain link for a word inside a sentence. A button with an address is for a step that stands alone.',
      'Use Switch when the press turns a setting on or off.',
    ],
  },
  'button-group': {
    use: [
      'Two or more buttons work on the same thing.',
      'Buttons should sit edge to edge, or close together, as one set.',
    ],
    avoid: ['Use ToggleGroup when the buttons stay pressed.', 'Use SegmentedControl to pick one of a few views.'],
  },
  'icon-button': {
    use: [
      'Space is short and the icon is well known, as in a toolbar.',
      'The label still names it, in the tooltip and for a screen reader.',
    ],
    avoid: ['Use Button when the action needs words to be understood.'],
  },
  'toggle': {
    use: ['One choice stays on until it is pressed again, like bold text.'],
    avoid: [
      'Use Switch for a setting that takes effect at once.',
      'Use ToggleGroup when several toggles belong together.',
    ],
  },
  'clipboard': {
    use: ['There is a value that people paste somewhere else, like an id or a link.'],
    avoid: ['Use CodeLine for a command, which brings its own copy button.'],
  },
  'link-overlay': {
    use: ['A whole card or row should follow one link.'],
    avoid: [
      'Use Button when the press does something on this page.',
      'Use Card with an address when nothing else inside needs a link of its own.',
    ],
  },
  'stack': {
    use: ['Things stand in one row or one column, with even gaps.'],
    avoid: ['Use Card or Panel when the group also needs a surface.'],
  },
  'card': {
    use: ['A few facts or controls belong together.', 'The whole surface can be one link or one click.'],
    avoid: [
      'Use Panel when the group needs a heading that readers can jump to.',
      'Use DisclosureCard when the detail should stay closed at first.',
    ],
  },
  'panel': {
    use: ['A part of the page needs a surface and a real heading.'],
    avoid: ['Use Card for a small group whose title is only a label.'],
  },
  'material': {
    use: [
      'A part of the page should be glass, or flat, whatever is around it.',
      'A part of the page reads in the other direction.',
    ],
    avoid: ['Use Card or Panel to draw a surface. Material only decides how surfaces inside it look.'],
  },
  'aspect-ratio': {
    use: [
      'A picture, a video or a map must keep its shape as the page narrows.',
      'The space should be held before the content arrives.',
    ],
    avoid: ['Use Skeleton alone when the height is already known.'],
  },
  'pane-divider': {
    use: ['Two or more parts share a space, and readers want to decide how much each one gets.'],
    avoid: [
      'Use Stack when the sizes never change.',
      'Use Drawer when the second part is only needed now and then.',
      'Use ResizeHandle when the app lays the panes out itself, or needs their size in pixels.',
    ],
  },
  'resize-handle': {
    use: ['One pane of a layout you already have, such as a sidebar, should take the width the reader gives it.'],
    avoid: ['Use PaneDivider when it can hold the panes. It shares out the space between them for you.'],
  },
  'scroll-area': {
    use: ['Long content has to stay inside a box of a set height.'],
    avoid: ['Use Table with a maximum height for rows, so that the head stays in view.'],
  },
  'section-header': {
    use: ['A section needs a name with a count, an icon or an action beside it.'],
    avoid: [
      'Use Eyebrow for a small label with nothing beside it.',
      'Use Panel when the section also needs a surface.',
    ],
  },
  'divider-label': {
    use: ['Two parts of a page need a break that says something, like “or”.'],
    avoid: ['Use SectionHeader when the words name what follows.'],
  },
  'eyebrow': {
    use: ['A heading or a figure needs a small label above it.'],
    avoid: [
      'Use SectionHeader when a count or an action goes with the label.',
      'Use Badge for a label on something else.',
    ],
  },
  'bottom-navigation': {
    use: ['A phone app has three to five main pages.'],
    avoid: [
      'Use Sidebar on a wide screen, or when there are more pages.',
      'Use Tabs to switch views inside one page.',
    ],
  },
  'breadcrumb': {
    use: ['Pages sit inside other pages, and readers need the way back up.'],
    avoid: ['Use Steps for a task that is done in order.'],
  },
  'context-menu': {
    use: [
      'A row or a card has actions of its own, and a reader expects them on a right click.',
      'The same actions can be reached some other way too, since nothing shows that this menu is there.',
    ],
    avoid: ['Use Menu when the actions need a button that can be seen.'],
  },
  'menu': {
    use: [
      'Several actions belong to one thing, and there is no room for a button each.',
      'Some choices are on or off, or open more choices.',
    ],
    avoid: ['Use Select when the choice is a value in a form.', 'Use Popover when the panel holds controls.'],
  },
  'navigation-menu': {
    use: ['A site has a few groups of pages, shown along the top.'],
    avoid: ['Use Sidebar for an app with many pages.', 'Use Menu when the items are actions.'],
  },
  'pagination': {
    use: ['A long list is split into pages, and readers may want to jump to one.'],
    avoid: ['Use the paging of Table when the list is a table.'],
  },
  'sidebar': {
    use: ['An app has many pages, in groups, and there is room at the side.'],
    avoid: ['Use BottomNavigation for a few pages on a phone.', 'Use TableOfContents for the headings of one page.'],
  },
  'steps': {
    use: ['A task has a few parts that are best done in order.'],
    avoid: [
      'Use Tabs when the parts can be read in any order.',
      'Use ProgressLinear when there is nothing for the reader to do.',
    ],
  },
  'table-of-contents': {
    use: ['A long page has headings, and readers look for one of them.'],
    avoid: ['Use Sidebar to move between pages.', 'Use Tabs when only one part should show at a time.'],
  },
  'tabs': {
    use: ['One thing has a few views, and each has a panel of its own.'],
    avoid: ['Use SegmentedControl when there is no panel, only a choice.', 'Use NavigationMenu to go to other pages.'],
  },
  'skip-nav': {
    use: ['Links come before the main content on every page.'],
    avoid: ['Use TableOfContents to reach the headings of a page.'],
  },
  'input': {
    use: ['The answer is a few words on one line.'],
    avoid: ['Use Textarea when it can run to several lines.', 'Use NumberInput for an amount.'],
  },
  'textarea': {
    use: ['The answer can run to several lines, like notes or a message.'],
    avoid: ['Use Input when one line is enough.'],
  },
  'number-input': {
    use: ['The answer is an exact amount, typed or stepped.'],
    avoid: [
      'Use Slider when the feel matters more than the figure.',
      'Use Input for digits that are not an amount, like a phone number.',
    ],
  },
  'date-input': {
    use: ['Readers know the date and only need to type it, like a birthday.'],
    avoid: ['Use DatePicker when seeing the month helps.'],
  },
  'date-picker': {
    use: ['Readers choose a day by looking at the week around it.', 'The date needs a time as well.'],
    avoid: [
      'Use DateInput for a date that is known by heart.',
      'Use Calendar to pick a range, or to keep the month on the page.',
    ],
  },
  'time-picker': {
    use: ['The answer is a time of day.'],
    avoid: ['Use DatePicker with a time when the day matters too.', 'Use Timer to count time.'],
  },
  'password-input': {
    use: ['The answer is a secret, and readers may want to check what they typed.'],
    avoid: ['Use PinInput for a short code.'],
  },
  'pin-input': {
    use: ['The answer is a short code of a known length, like one sent to a phone.'],
    avoid: ['Use PasswordInput for a password.', 'Use Input when the length can vary.'],
  },
  'tags-input': {
    use: ['The answer is several short values that readers make up themselves.'],
    avoid: [
      'Use CheckboxGroup when there are only a few values to choose from.',
      'Use Listbox to choose several from a longer list.',
    ],
  },
  'field': {
    use: ['You bring a control this kit does not have, and it needs a label, a hint and an error.'],
    avoid: ['Use Input, Select or another field of the kit when one fits. They have a label already.'],
  },
  'fieldset': {
    use: ['Several fields answer one question, like an address.', 'They are all disabled together.'],
    avoid: ['Use CheckboxGroup when all of them are checkboxes.'],
  },
  'input-group': {
    use: ['A field needs a unit, a prefix or a button joined to it.'],
    avoid: ['Use the mark of Input for a small icon inside the field.'],
  },
  'editable': {
    use: ['Text is mostly read, and changed now and then where it stands.'],
    avoid: ['Use Input in a form, where readers expect a field.'],
  },
  'select': {
    use: [
      'One option is picked from a list that is too long to show.',
      'Options need groups, icons or a second line.',
    ],
    avoid: [
      'Use RadioGroup when there are only a few options.',
      'Use Autocomplete when typing is faster than looking.',
    ],
  },
  'native-select': {
    use: ['The page is mostly used on a phone, where the system has a picker of its own.'],
    avoid: ['Use Select when options need an icon or a second line.'],
  },
  'autocomplete': {
    use: [
      'The list is long and readers know what they are looking for.',
      'The options come from a server, or readers can add their own.',
    ],
    avoid: ['Use Select when the list is short enough to look through.', 'Use TagsInput for several values.'],
  },
  'listbox': {
    use: ['The options should stay in view.', 'Several can be chosen from one list.'],
    avoid: ['Use Select when space is short and only one is chosen.', 'Use Menu when the items are actions.'],
  },
  'checkbox': {
    use: ['One thing is agreed to or turned on, and sent with a form.'],
    avoid: ['Use Switch when it takes effect at once.', 'Use RadioGroup when only one of several can be chosen.'],
  },
  'checkbox-group': {
    use: ['Any number of a few options can be on.'],
    avoid: ['Use RadioGroup when only one can be chosen.', 'Use Listbox when the list is long.'],
  },
  'radio-group': {
    use: ['One of a few options is chosen, and readers should see them all.'],
    avoid: ['Use Select when the list is long.', 'Use CheckboxGroup when more than one can be chosen.'],
  },
  'rating-group': {
    use: ['Readers say how good something was, or see what others said.'],
    avoid: ['Use Slider for a value in a wider range.'],
  },
  'calendar': {
    use: ['The month should stay on the page.', 'Readers pick a range of days.'],
    avoid: ['Use DatePicker when the date is one field of a form.'],
  },
  'segmented-control': {
    use: ['One of two to four short options is always on, like day or week.'],
    avoid: ['Use Tabs when each option has a panel of its own.', 'Use Select when there are more than four.'],
  },
  'toggle-group': {
    use: ['A few toggles belong together, and one or several can be on.'],
    avoid: ['Use SegmentedControl to pick a view.', 'Use CheckboxGroup in a form with longer labels.'],
  },
  'switch': {
    use: ['A setting turns on or off at once, without a Save button.'],
    avoid: ['Use Checkbox when the change waits for the form to be sent.'],
  },
  'color-picker': {
    use: ['Readers choose any colour, by eye or by its code.', 'A few swatches give them a start.'],
    avoid: ['Use RadioGroup when only a few named colours are allowed.'],
  },
  'signature-pad': {
    use: ['A person has to sign by hand.'],
    avoid: ['Use Checkbox when it is enough to agree.'],
  },
  'slider': {
    use: ['The value is found by feel, like volume, and the exact figure matters less.'],
    avoid: ['Use NumberInput when the exact figure matters.', 'Use AngleSlider for a direction.'],
  },
  'file-upload': {
    use: ['Readers hand over files, dropped in or chosen.', 'The type, the size or the number of files is limited.'],
    avoid: ['Use ImageCropper once a picture is there and has to be cut.'],
  },
  'image-cropper': {
    use: ['A picture must fit a frame, like a profile picture or a cover.'],
    avoid: ['Use FileUpload to get the picture first.'],
  },
  'angle-slider': {
    use: ['The value is a direction, like the angle of a gradient.'],
    avoid: ['Use Slider for a value with a start and an end.'],
  },
  'table': {
    use: [
      'Many things share the same facts, and readers compare them.',
      'Rows are sorted, split into pages, or hold rows of their own.',
    ],
    avoid: ['Use Listbox when readers choose from the rows.', 'Use BarRow to compare one figure.'],
  },
  'carousel': {
    use: ['A few slides are nice to see but not needed.'],
    avoid: ['Use Tabs when readers look for one of them.', 'Use Stack when all of them should be seen.'],
  },
  'accordion': {
    use: ['Several sections stand under each other, and most readers need one or two.'],
    avoid: ['Use Disclosure for a single section.', 'Use Tabs when the sections are views of the same thing.'],
  },
  'disclosure': {
    use: ['One piece of detail can wait until it is asked for.'],
    avoid: ['Use Accordion for several in a row.', 'Use DisclosureCard when it needs a surface or a tone.'],
  },
  'disclosure-card': {
    use: [
      'A record has a summary worth reading and a detail that can wait.',
      'A warning or a failure should stand out in a list.',
    ],
    avoid: ['Use Disclosure for detail inside running text.', 'Use Card when everything should be in view.'],
  },
  'marquee': {
    use: ['A row of short items, like names or news, is there for the mood.'],
    avoid: ['Use Carousel when readers should look at each one.', 'Use Stack when they must all be read.'],
  },
  'avatar': {
    use: ['A person is shown beside what they did.'],
    avoid: ['Use Badge for a label.'],
  },
  'badge': {
    use: ['Something needs a short label, like new or draft.'],
    avoid: ['Use Status when the words say how something went.', 'Use Button when it can be pressed.'],
  },
  'status': {
    use: ['A row or a card says what state something is in.'],
    avoid: ['Use Alert when readers have to act on it.', 'Use Badge for a label that is not a state.'],
  },
  'metric-card': {
    use: ['One figure matters by itself.'],
    avoid: ['Use BarRow to compare several.', 'Use Table when there are many.'],
  },
  'bar-row': {
    use: ['A few values of the same kind are compared.'],
    avoid: ['Use MetricCard for one figure.', 'Use ProgressLinear for how far along one thing is.'],
  },
  'diff': {
    use: ['Readers go through what changed in a file, with the line numbers of both sides.'],
    avoid: ['Use CodeBlock to mark a line or two in a sample.'],
  },
  'prose': {
    use: ['You show Markdown. Give `proseElements` to your parser as its `components`.'],
    avoid: ['Use Table for data to sort or select. A table in Prose is only read.'],
  },
  'code-block': {
    use: ['Readers read several lines of code, or see what changed in them.'],
    avoid: ['Use CodeLine for one command.', 'Use OutputBlock for what a program printed.'],
  },
  'code-line': {
    use: ['Readers copy one command or one line.'],
    avoid: ['Use CodeBlock for more than a line.'],
  },
  'output-block': {
    use: ['The page shows what a program printed, which can be long.'],
    avoid: ['Use CodeBlock for code, with colours and line numbers.'],
  },
  'qr-code': {
    use: ['Something on the screen should move to a phone.'],
    avoid: ['Use Clipboard when it is needed on the same device.'],
  },
  'timer': {
    use: ['Readers wait for an end, or measure how long something takes.'],
    avoid: ['Use TimePicker to choose a time of day.'],
  },
  'empty-state': {
    use: ['A list has nothing in it yet, or a search found nothing.'],
    avoid: [
      'Use Loader while the content is still on its way.',
      'Use Alert when something failed and the rest of the page still works.',
    ],
  },
  'alert': {
    use: ['Something is wrong or worth knowing, and stays true until it is dealt with.'],
    avoid: ['Use Toast for news that can pass by.', 'Use AlertDialog when the reader has to answer first.'],
  },
  'toast': {
    use: ['Something just happened, and nobody has to act on it.', 'The last action can be undone.'],
    avoid: ['Use Alert when the message must stay.', 'Use Dialog when it needs an answer.'],
  },
  'progress-linear': {
    use: ['Work goes on, and you know how far along it is.', 'There is a full row for it.'],
    avoid: ['Use Spinner for a short wait.', 'Use Steps when the reader does the work.'],
  },
  'progress-circular': {
    use: ['Work goes on in a small space, like a card.'],
    avoid: ['Use ProgressLinear when there is a full row.', 'Use Spinner in place of a figure nobody knows.'],
  },
  'spinner': {
    use: ['A short wait has no known end, beside words or in a small space.'],
    avoid: ['Use Loader when a whole region is loading.', 'Use the busy state of Button inside a button.'],
  },
  'loader': {
    use: ['A whole region has nothing to show yet, and a few words say why.'],
    avoid: ['Use Skeleton when you know the shape of what is coming.', 'Use Spinner in a small space.'],
  },
  'skeleton': {
    use: ['The shape of the content is known before the content is.'],
    avoid: ['Use Loader when the shape is not known.', 'Use ProgressLinear for a long wait with a known end.'],
  },
  'dialog': {
    use: ['A short task has to be finished or left before anything else goes on.'],
    avoid: ['Use AlertDialog to confirm something that is hard to undo.', 'Use Drawer for a longer form.'],
  },
  'alert-dialog': {
    use: ['An action is hard to undo, and one press should not be enough.'],
    avoid: ['Use Toast with an undo action when it can be undone.', 'Use Dialog for anything longer than a question.'],
  },
  'drawer': {
    use: ['Detail or a longer form opens without leaving the page.', 'On a phone, a sheet comes up from the bottom.'],
    avoid: ['Use Dialog for a short question.', 'Use FloatingPanel when the page behind has to stay in use.'],
  },
  'floating-panel': {
    use: ['A tool stays open while readers work on the page, like search or a log.'],
    avoid: ['Use Drawer when the page can wait.', 'Use Popover for something short beside its button.'],
  },
  'popover': {
    use: ['A few controls or facts belong to one button.'],
    avoid: ['Use Menu for a list of actions.', 'Use Tooltip for a few words.'],
  },
  'hover-card': {
    use: ['A link can show a little of what it leads to.'],
    avoid: [
      'Use Popover when it holds controls, or is needed on a touch screen.',
      'Use Tooltip to explain a control.',
    ],
  },
  'tooltip': {
    use: ['A control needs a few extra words, and works without them.'],
    avoid: ['Use Popover for more than a sentence.', 'Use the hint of a field for what readers must know.'],
  },
  'tour': {
    use: ['A page is new to someone, or has something new on it.'],
    avoid: ['Use Popover for help that readers open themselves.', 'Use Steps for a task they have to finish.'],
  },
};
