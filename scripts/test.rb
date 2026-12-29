# frozen_string_literal: true
require 'json'
require 'fileutils'

Dir.chdir(File.expand_path('..', __dir__))
FileUtils.mkdir_p('reports')
path = 'reports/tests.json'
success = system('yarn', 'test', '--reporter=json', "--outputFile=#{path}")
abort '未能生成 JSON 报告' unless File.file?(path)
data = JSON.parse(File.read(path))
lines = ['# 快译自动化测试', '', "通过 #{data['numPassedTests']} / #{data['numTotalTests']}", '']
data.fetch('testResults').each do |suite|
  suite.fetch('assertionResults').each do |item|
    lines << "- [#{item['status'] == 'passed' ? 'x' : ' '}] #{item['fullName']}"
  end
end
File.write('reports/tests.md', lines.join("\n") + "\n")
puts lines
exit(success ? 0 : 1)
