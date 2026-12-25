const R = String.raw;
module.exports = {
  id: 'go',
  course: { name: 'Go', badge: 'Go', color: '#CFFAFE', ink: '#155E75', mode: 'remote', runtime: 'go', file: 'main.go', lang: 'go', tagline: 'Simple, fast, built for the cloud', desc: 'Learn Go, the language behind much of cloud software: functions, slices and channels.' },
  order: ['hello-go','functions','slices','channels'],
  lessons: [
    { slug: 'hello-go', title: 'Hello, Go', desc: 'Write your first Go program with package main and fmt.Println.',
      body: R`
~~~
package main

import "fmt"

func main() {
    fmt.Println("Hello")
}
~~~

Every Go file starts with a [[package]]. Programs use [[package main]] and a [[main]] function. [[fmt]] is the package for printing. Go is strict: unused imports and unused variables are errors, which keeps code clean.`,
      starter: R`package main

import "fmt"

func main() {
	fmt.Println("Hello")
}`,
      task: 'Print <strong>Hello, LearnCodeLab!</strong> instead.',
      solution: R`package main

import "fmt"

func main() {
	fmt.Println("Hello, LearnCodeLab!")
}`,
      expect: { in: 'code', re: /fmt\.Println\(\s*"Hello, LearnCodeLab!"\s*\)/ }, out: /Hello, LearnCodeLab!/ },
    { slug: 'functions', title: 'Functions and variables', desc: 'Declare variables and write functions with typed parameters in Go.',
      body: R`
~~~
func add(a int, b int) int {
    return a + b
}

x := 10          // := creates and sets a variable
var name string = "Asha"
~~~

The type comes **after** the name. [[:=]] is the short way to create a variable and let Go work out its type.`,
      starter: R`package main

import "fmt"

func add(a int, b int) int {
	return a - b
}

func main() {
	fmt.Println(add(2, 3))
}`,
      task: 'The function has a bug. Make <code>add</code> really add so it prints <strong>5</strong>.',
      solution: R`package main

import "fmt"

func add(a int, b int) int {
	return a + b
}

func main() {
	fmt.Println(add(2, 3))
}`,
      expect: { in: 'code', re: /return\s+a\s*\+\s*b/ }, out: /^5$/m },
    { slug: 'slices', title: 'Slices', desc: 'Use Go slices, growable lists, with append and len.',
      body: R`
A **slice** is Go's growable list.

~~~
nums := []int{1, 2, 3}
nums = append(nums, 4)
fmt.Println(len(nums))   // 4
~~~

[[append]] returns the new slice, so assign it back to the variable.`,
      starter: R`package main

import "fmt"

func main() {
	nums := []int{1, 2, 3}
	fmt.Println(len(nums))
}`,
      task: 'Add a fourth number with <code>nums = append(nums, 4)</code> before printing. It should print <strong>4</strong>.',
      solution: R`package main

import "fmt"

func main() {
	nums := []int{1, 2, 3}
	nums = append(nums, 4)
	fmt.Println(len(nums))
}`,
      expect: { in: 'code', re: /append\(\s*nums\s*,\s*4\s*\)/ }, out: /^4$/m },
    { slug: 'channels', title: 'Goroutines and channels', desc: 'Run code concurrently with goroutines and pass messages between them with channels.',
      body: R`
Go makes doing many things at once easy.

- A **goroutine** is a function running at the same time: [[go f()]]
- A **channel** carries values between goroutines

~~~
ch := make(chan string)
go func() { ch <- "ping" }()   // send
msg := <-ch                    // receive (waits until a value arrives)
~~~

Receiving waits for the sender, so the two goroutines stay in step without locks.`,
      starter: R`package main

import "fmt"

func main() {
	ch := make(chan string)
	go func() {
		ch <- "ping"
	}()
	fmt.Println("waiting")
}`,
      task: 'Receive the message with <code>msg := &lt;-ch</code> and print <code>msg</code>. It should print <strong>ping</strong>.',
      solution: R`package main

import "fmt"

func main() {
	ch := make(chan string)
	go func() {
		ch <- "ping"
	}()
	msg := <-ch
	fmt.Println(msg)
}`,
      expect: { in: 'code', re: /<-\s*ch/ }, out: /ping/ }
  ]
};
