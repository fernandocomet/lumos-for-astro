import {defineArrayMember, defineField, defineType} from 'sanity'

export const vibecoding = defineType({
  name: 'vibecoding',
  title: 'Vibe Coding',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tag',
      title: 'Tag',
      type: 'string',
      options: {list: ['Project', 'Writing']},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tools',
      title: 'Tools',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({name: 'description', title: 'Description', type: 'text'}),
    defineField({name: 'link', title: 'Link', type: 'url'}),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'wheel',
      title: 'Wheel',
      description: 'How this entry appears on fernandocomet.com/wheel/',
      type: 'object',
      options: {collapsible: true, collapsed: false},
      fields: [
        defineField({name: 'show', title: 'Show on the wheel', type: 'boolean', initialValue: false}),
        defineField({
          name: 'name',
          title: 'Short name',
          description: 'Up to 22 characters fit on a slice. Leave empty to use the title.',
          type: 'string',
        }),
        defineField({
          name: 'text',
          title: 'Text',
          description: 'Two or three paragraphs, separated by an empty line. Shown after the description.',
          type: 'text',
          rows: 12,
        }),
        defineField({
          name: 'article',
          title: 'Medium article',
          description: 'Only if the link above goes to the project itself.',
          type: 'url',
        }),
      ],
    }),
  ],
  orderings: [
    {title: 'Date, newest first', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'title', tag: 'tag', date: 'date'},
    prepare: ({title, tag, date}) => ({
      title: title || 'Untitled',
      subtitle: [tag, date].filter(Boolean).join(' · '),
    }),
  },
})
