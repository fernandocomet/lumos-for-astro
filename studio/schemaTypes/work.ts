import {defineField, defineType} from 'sanity'

const block = (name: string, title: string) =>
  defineField({name, title, type: 'contentBlock'})

export const work = defineType({
  name: 'work',
  title: 'Work',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string'}),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['http', 'https'], allowRelative: false}),
    }),
    defineField({name: 'year', title: 'Year', type: 'string'}),
    defineField({name: 'role', title: 'Role', type: 'string'}),
    defineField({name: 'about', title: 'About', type: 'text'}),
    block('challenge', 'Challenge'),
    block('contribution', 'Contribution'),
    block('situation', 'Situation'),
    block('task', 'Task'),
    block('action', 'Action'),
    block('result', 'Result'),
    defineField({name: 'reflection', title: 'Reflection', type: 'text'}),
  ],
  orderings: [
    {title: 'Name', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'name', year: 'year', role: 'role', media: 'challenge.image'},
    prepare: ({title, year, role, media}) => ({
      title: title || 'Untitled work',
      subtitle: [year, role].filter(Boolean).join(' · '),
      media,
    }),
  },
})
