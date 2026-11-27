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
      options: {list: ['Project', 'Writing', 'Skill']},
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
